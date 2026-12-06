const map = {а:'a',б:'b',в:'v',г:'h',ґ:'g',д:'d',е:'e',є:'ye',ж:'zh',з:'z',и:'y',і:'i',ї:'yi',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ы:'y',э:'e',ю:'yu',я:'ya',ё:'yo',ь:'',ъ:''};
const slug = s => String(s || '').toLowerCase().split('').map(ch => map[ch] !== undefined ? map[ch] : ch).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
module.exports = {
  eleventyComputed: {
    permalink: d => {
      let p = d.permalink;
      if (!p) p = '/kvartira/' + (slug(d.title) || d.page.fileSlug) + '/';
      if (p[0] !== '/') p = '/' + p;
      if (!p.endsWith('/')) p += '/';
      return p;
    },
    seo_title: d => d.seo_title || (d.title + ' — аренда ' + (d.type === 'day' ? 'посуточно' : 'на длительный срок') + ' в Киеве | Grand Artel'),
    seo_description: d => d.seo_description ||
      (d.title + ': ' + d.rooms + '-комн. квартира, ' + d.district + ' район, м. ' + d.metro + '. ' +
       Number(d.price).toLocaleString('ru-RU') + ' ₴ ' + (d.type === 'day' ? 'за сутки' : 'в месяц') + '. Позвоните или напишите, подберём даты.').slice(0, 300),
    og_image: d => d.og_image || d.image || ''
  }
};
