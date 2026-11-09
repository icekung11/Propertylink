import type { Language } from './preferences';
export function localizedNumber(value:number,language:Language='th'):string {
 return new Intl.NumberFormat(language==='th'?'th-TH':'en-US').format(value);
}
export function localizedPrice(price:number,language:Language='th'):string {
 return new Intl.NumberFormat(language==='th'?'th-TH':'en-US',{style:'currency',currency:'THB',currencyDisplay:'narrowSymbol',maximumFractionDigits:0}).format(price);
}
export function localizedDate(value:string|Date,language:Language='th'):string {
 return new Intl.DateTimeFormat(language==='th'?'th-TH':'en-GB',{day:'2-digit',month:'short',year:'numeric'}).format(new Date(value));
}
export function localizedDateTime(value:string|Date,language:Language='th'):string {
 return new Intl.DateTimeFormat(language==='th'?'th-TH':'en-GB',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(value));
}
export function localizedRelativeTime(value:string|Date,language:Language='th'):string {
 const seconds=Math.round((new Date(value).getTime()-Date.now())/1000);const formatter=new Intl.RelativeTimeFormat(language,{numeric:'auto'});
 if(Math.abs(seconds)<60)return formatter.format(seconds,'second');
 if(Math.abs(seconds)<3600)return formatter.format(Math.round(seconds/60),'minute');
 if(Math.abs(seconds)<86400)return formatter.format(Math.round(seconds/3600),'hour');
 return formatter.format(Math.round(seconds/86400),'day');
}
export const formatPrice=(price:number)=>localizedPrice(price);
export const formatDate=(value:string|Date)=>localizedDate(value);
export const formatRelativeTime=(value:string|Date)=>localizedRelativeTime(value);
