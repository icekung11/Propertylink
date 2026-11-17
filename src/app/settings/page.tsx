"use client";
import { useEffect, useState } from 'react';
import { AlertCircle, Bell, Shield, Monitor, CheckCircle, Languages } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { usePreferences } from '@/context/PreferencesContext';
import type { Preferences } from '@/lib/preferences';
import PasswordForm from '@/components/PasswordForm';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const {user,showToast,setShowLoginModal,logout}=useApp();
  const router=useRouter();
  const [closingAccount,setClosingAccount]=useState(false);
  const {preferences,loading,settingsError,savePreferences,translateText}=usePreferences();
  const [draft,setDraft]=useState<Preferences>(preferences);
  const [activeTab,setActiveTab]=useState<'notifications'|'security'|'preferences'>('preferences');
  const [saving,setSaving]=useState(false);
  const [saveError,setSaveError]=useState('');
  useEffect(()=>{setDraft({...preferences});setSaveError('');},[preferences,user?.id]);
  const closeAccount = async () => {
    if (closingAccount || !window.confirm(translateText(user?.roles.includes("SELLER")
      ? "Close your account and withdraw your published and pending listings?"
      : "Close your account and sign out on all devices?"))) return;
    setClosingAccount(true);
    try {
      const response = await fetch("/api/users/me", { method: "DELETE" });
      if (!response.ok) throw new Error("Unable to close account.");
      logout();
      showToast("Account closed.");
      router.replace("/");
    } catch {
      showToast("Unable to close account.", "error");
    } finally {
      setClosingAccount(false);
    }
  };
  const tabs=[{id:'notifications',label:'Notifications',icon:Bell},{id:'security',label:'Security & Privacy',icon:Shield},{id:'preferences',label:'Preferences',icon:Monitor}] as const;
  if(!user)return <div className="max-w-[1280px] mx-auto px-6 py-24 text-center"><AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4"/><h1 className="text-xl font-semibold mb-2">{translateText("Sign In Required")}</h1><p className="text-[#66758A] mb-6">{translateText("Please sign in to view your settings.")}</p><button onClick={()=>setShowLoginModal(true)} className="px-5 py-2.5 bg-[#1672DC] text-white rounded-lg">{translateText("Sign In")}</button></div>;
  return <div className="min-h-[calc(100vh-64px)] bg-[#F5F8FC] py-8"><div className="max-w-4xl mx-auto px-6">
    <h1 className="text-2xl font-bold text-[#10243E] mb-6">{translateText("Settings")}</h1>
    <div className="flex flex-col md:flex-row gap-6"><nav aria-label={translateText("Settings")} className="w-full md:w-64 shrink-0 space-y-1">{tabs.map(({id,label,icon:Icon})=><button key={id} onClick={()=>setActiveTab(id)} aria-pressed={activeTab===id} className={'w-full flex gap-3 items-center px-4 py-3 rounded-xl border text-sm '+(activeTab===id?'bg-white border-[#D9E1EA] text-[#1672DC]':'border-transparent text-[#66758A]')}><Icon className="w-4 h-4"/>{translateText(label)}</button>)}</nav>
    <div className="flex-1 bg-white rounded-xl border border-[#D9E1EA] p-6 lg:p-8">
      {loading&&<p role="status">{translateText("Loading settings…")}</p>}
      {settingsError&&<p role="alert" className="text-red-600 mb-4">{translateText(settingsError)}</p>}
      {!loading&&activeTab==='preferences'&&<div className="space-y-6"><h2 className="text-lg font-bold">{translateText("Preferences")}</h2><p className="text-sm text-[#66758A]">{translateText("Changes apply after you save and are stored with your account.")}</p>
        <div className="rounded-xl border border-[#D9E1EA] bg-[#F5F8FC] p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-white text-[#1672DC]"><Languages className="h-5 w-5" /></div><div><p className="text-sm font-semibold text-[#10243E]">{translateText("Display language")}</p><p className="mt-1 text-xs leading-relaxed text-[#66758A]">{translateText("Choose the language used across your workspace.")}</p></div></div>
          <label className="block text-sm font-medium text-[#10243E]">{translateText("Language")}<select name="language" value={draft.language} onChange={event=>setDraft({...draft,language:event.target.value as Preferences['language']})} className="mt-2 block w-full rounded-lg border border-[#D9E1EA] bg-white px-3 py-3 text-sm outline-none focus:border-[#1672DC] focus:ring-2 focus:ring-blue-100"><option value="en">{translateText("English (US)")}</option><option value="th">{translateText("Thai (ภาษาไทย)")}</option></select></label>
        </div>
      </div>}
      {!loading&&activeTab==='notifications'&&<div className="space-y-5"><h2 className="text-lg font-bold">{translateText("Notification Preferences")}</h2>
        <label className="flex items-start justify-between gap-5 p-4 border rounded-lg"><span><span className="block font-medium">{translateText("Unread notification badges")}</span><span className="text-sm text-[#66758A]">{translateText("Show unread counts and notification indicators in the header.")}</span></span><input name="showUnreadBadge" type="checkbox" checked={draft.showUnreadBadge} onChange={event=>setDraft({...draft,showUnreadBadge:event.target.checked})} className="mt-1 accent-[#1672DC]"/></label>
        <p className="text-sm text-[#66758A]">{translateText("Email, browser push and marketing delivery are not connected yet.")}</p>
        {['Email Notifications','Push Notifications','Marketing & Promotions'].map(label=><div key={label} className="p-4 border rounded-lg flex items-center justify-between text-sm"><span>{translateText(label)}</span><span className="text-[#66758A]">{translateText("Not available yet")}</span></div>)}
      </div>}
      {!loading&&activeTab==='security'&&<div className="space-y-6"><PasswordForm/><div className="border-t pt-5"><h2 className="font-semibold">{translateText("Two-Factor Authentication (2FA)")}</h2><p className="text-sm text-[#66758A] mt-2">{translateText("Two-factor authentication is not available yet.")}</p></div>
        <section className="border-t pt-5">
          <h2 className="font-semibold">{translateText("Close account")}</h2>
          <p className="mt-2 text-sm text-[#66758A]">{translateText("Closing your account prevents sign-in and ends all existing sessions.")}</p>
          <button type="button" onClick={closeAccount} disabled={closingAccount}
            className="mt-4 w-full rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60 sm:w-auto">
            {translateText(closingAccount ? "Closing account…" : "Close account")}
          </button>
        </section>
      </div>}
      {activeTab!=='security'&&<div className="border-t mt-8 pt-6">{saveError&&<p role="alert" className="text-sm text-red-600 mb-4">{translateText(saveError)}</p>}<button disabled={loading||saving||!!settingsError} onClick={async()=>{if(saving)return;setSaving(true);setSaveError('');try{await savePreferences(draft);showToast('Settings saved successfully');}catch(error){setSaveError(error instanceof Error?error.message:'Unable to save settings.');}finally{setSaving(false);}}} className="flex items-center gap-2 ml-auto px-6 py-2.5 bg-[#1672DC] text-white rounded-lg disabled:opacity-50"><CheckCircle className="w-4 h-4"/>{translateText(saving?'Saving…':'Save Preferences')}</button></div>}
    </div></div></div></div>;
}
