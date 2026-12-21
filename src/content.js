import {media, captions} from './narration.js'
export {media}

export const profile = {
  name: 'Suren Shaboyan',
  github: 'https://github.com/nerus-dev',
  phone: '+374 77 88 33 37',
  email: 'surenshaboyan2@gmail.com',
  telegram: 'https://t.me/shaboyansuren',
  linkedin: 'https://www.linkedin.com/in/suren-shaboyan-95a0b3299/',
  avatar: ''
}

export const phone=profile.phone.replaceAll(' ','')
export const whatsapp='https://wa.me/'+phone.slice(1)
export const vCard=[
  'BEGIN:VCARD','VERSION:3.0','N:Shaboyan;Suren;;;','FN:'+profile.name,
  'TEL;TYPE=CELL:'+phone,'EMAIL;TYPE=INTERNET,WORK:'+profile.email,
  'ADR;TYPE=WORK:;;;Yerevan;;;Armenia',
  ...[profile.telegram,whatsapp,profile.linkedin,profile.github].map(url=>'URL:'+url),
  'END:VCARD',''
].join('\r\n')

export const mediaIds = ['carbonlab','ares','mekstep-web','mekstep-lms','accounting','video','crm','ecosystem','suren']
export const replacements = {}
export const welcome = {duration:media.suren.ru.duration,cues:captions('suren')}
