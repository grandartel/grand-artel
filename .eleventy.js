module.exports = function (cfg) {
  cfg.addPassthroughCopy({ "src/assets": "assets" });
  cfg.addPassthroughCopy({ "src/uploads": "uploads" });
  cfg.addGlobalData("build", () => String(Date.now())); // чтобы браузер брал свежие style.css и app.js
  cfg.addPassthroughCopy({ "src/zayavka.php": "zayavka.php" }); // приём заявок с формы
  cfg.addFilter("pick", (list, type, district) =>
    list.map(i => i.data).filter(a => (!type || a.type === type) && (!district || a.district === district)));
  cfg.addFilter("money", n => Number(n).toLocaleString("ru-RU"));
  cfg.addFilter("lineColor", (m, lines) => { for (const l of lines) if (l.s.includes(m)) return l.c; return "#888"; });
  cfg.addFilter("paras", t => String(t||"").split(/\n\s*\n/).filter(x=>x.trim()).map(x=>"<p>"+x.trim().replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/\n/g,"<br>")+"</p>").join(""));
  cfg.addFilter("json", v => JSON.stringify(v));

  // Отчёт: какие страницы без SEO — печатается при каждой сборке
  cfg.addCollection("seoReport", (api) => {
    const rows = [];
    for (const p of api.getFilteredByTag("pages")) {
      const d = p.data, miss = [];
      if (!d.seo_title) miss.push("Title");
      if (!d.seo_description) miss.push("Description");
      if (!d.keyword) miss.push("Ключевая фраза");
      if (!d.og_image) miss.push("Картинка для соцсетей");
      if (!d.seo_text || d.seo_text.split(/\s+/).length < 100) miss.push("SEO-текст (меньше 100 слов)");
      rows.push({ url: d.permalink, miss });
    }
    const bad = rows.filter(r => r.miss.length);
    console.log("\n===== SEO-ОТЧЁТ: " + (rows.length - bad.length) + " из " + rows.length + " страниц готовы =====");
    bad.forEach(r => console.log("  " + r.url + "  →  не заполнено: " + r.miss.join(", ")));
    console.log("");
    return rows;
  });
  return { dir: { input: "src", output: "_site", includes: "_includes" }, markdownTemplateEngine: "njk", htmlTemplateEngine: "njk" };
};
