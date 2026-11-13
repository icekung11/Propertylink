const assert = require('node:assert/strict');
const { createHash, randomUUID, randomInt } = require('node:crypto');

// Own all test data; never alter existing listing text or reviewed translations.
async function createTranslatedListingFixture(prisma) {
  assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(new URL(process.env.DATABASE_URL).hostname), 'Local fixture database required');
  assert.notEqual(process.env.NODE_ENV, 'production');
  const ids = [];
  let seller;
  async function cleanup() {
    if (ids.length) await prisma.listing.deleteMany({ where: { id: { in: ids } } });
    if (seller) {
      await prisma.audit_logs.deleteMany({ where: { actor_user_id: seller.id } });
      await prisma.user.deleteMany({ where: { id: seller.id } });
    }
  }
  try {
    const category = await prisma.category.findUniqueOrThrow({ where: { code: 'house' } });
    const location = await prisma.location.findFirstOrThrow({ where: { name: { endsWith: 'Bangkok' } } });
    seller = await prisma.user.create({ data: {
      email: `translation-${randomUUID()}@example.invalid`, phone: `07${randomInt(10000000, 99999999)}`,
      firstName: 'Translation', lastName: 'Fixture', password_hash: '!disabled!', status: 'active',
      pdpa_accepted_at: new Date(), phone_verified_at: new Date(),
    } });
    const role = await prisma.role.findUniqueOrThrow({ where: { code: 'seller' } });
    await prisma.$queryRaw`SELECT assign_user_role(${seller.id}::uuid, ${role.id}::integer)`;
    const rows = [];
    for (let index = 0; index < 7; index++) {
      const title = `Translation fixture house ${index + 1}`;
      const description = `A test house with 3 bedrooms. Fixture ${index + 1}.`;
      const contentTranslations = {
        version: 1,
        sourceHash: createHash('sha256').update(JSON.stringify([title, description])).digest('hex'),
        th: { title: `บ้านทดสอบคำแปล ${index + 1}`, description: `บ้านสำหรับทดสอบ มี 3 ห้องนอน รายการ ${index + 1}` },
        en: { title, description },
      };
      const row = await prisma.listing.create({ data: {
        listingNo: `TRANSLATION-${randomUUID()}`, slug: `translation-${randomUUID()}`, title, description,
        contentTranslations, sellerId: seller.id, categoryId: category.id, location_id: location.id,
        price: 1000000, landAreaSqwa: 25, bedrooms: 3, status: 'DRAFT',
      } });
      ids.push(row.id);
      await prisma.listingImage.create({ data: { listingId: row.id, storage_key: `translation-${row.id}`, image_url: '/placeholder-property.svg', isCover: true, sortOrder: 0 } });
      rows.push(await prisma.listing.update({ where: { id: row.id }, data: index < 6 ? { status: 'APPROVED', publishedAt: new Date(), approved_at: new Date() } : {}, include: { category: true, locations: true } }));
    }
    return { listing: rows[0], homeRows: rows.filter(row => row.status === 'APPROVED'), rows, cleanup };
  } catch (error) {
    await cleanup();
    throw error;
  }
}

module.exports = { createTranslatedListingFixture };
