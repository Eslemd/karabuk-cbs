import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: 1400, height: 890 } });
const errors = [];
p.on("pageerror", (e) => {
  errors.push(e.message);
  console.error(e.message);
});
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 160));
});
p.on("response", (r) => {
  if (r.status() >= 400) console.log(r.status(), r.url());
});
p.setDefaultTimeout(5000);
const $ = (x) => p.locator(x),
  click = (x) => $(x).first().click(),
  wait = (ms) => p.waitForTimeout(ms),
  button = (x) => p.getByText(x, { exact: true }).last().click(),
  title = (x) => click('[title="' + x + '"]');
try {
  await p.goto(process.env.URL || "http://localhost:5173");
  await $(".pin").first().waitFor();
  await wait(1200);
  await p.screenshot({ path: "/tmp/cbs.png" });
  await click('.custom[title="Karabük Üniversitesi"] .pin');
  await $(".detail").waitFor();
  await click(".detail [title=Kapat]");
  await $("header input").fill("karabuk universitesi");
  await wait(320);
  assert((await $(".results .row").count()) >= 2);
  await click(".results .row:nth-child(2)");
  await button("Tampon bölge");
  await wait(1100);
  console.log(
    "buffer",
    await $(".detail")
      .innerText()
      .then((x) => x.slice(0, 460)),
  );
  await p.screenshot({ path: "/tmp/detail.png" });
  await p.evaluate(() => (window.print = () => {}));
  await button("PDF raporu");
  await wait(450);
  await p.pdf({
    path: "/tmp/cbs.pdf",
    format: "A4",
    margin: { top: "12mm", bottom: "12mm", left: "12mm", right: "12mm" },
  });
  await button("Rota oluştur");
  await p.mouse.click(500, 320);
  await wait(4900);
  console.log(
    "route",
    await $(".detail")
      .innerText()
      .then((x) => x.match(/Başlangıç[\s\S]{0,180}/)?.[0]),
  );
  await p.route("**/route/v1/**", (r) =>
    r.fulfill({ status: 200, body: "{}" }),
  );
  await button("Rota oluştur");
  await p.mouse.click(590, 450);
  await p.getByText(/Rota alınamadı/).waitFor();
  await button("Karşılaştır");
  await $("article select").selectOption({ index: 1 });
  await button("Birlikte haritada göster");
  await wait(1100);
  await title("Panel");
  await button("Filtreleri temizle");
  await $("aside select").first().selectOption("Sağlık");
  await $("aside select").last().selectOption("Safranbolu");
  await wait(350);
  assert(
    (await $(".row").allTextContents()).every((x) => x.includes("Safranbolu")),
  );
  await button("Filtreleri temizle");
  await click("nav button:last-child");
  await button("Kurum yoğunluğu");
  await wait(550);
  assert((await $(".leaflet-heatmap-layer").count()) === 1);
  await button("Kurum yoğunluğu");
  await $(".sidebar select").last().selectOption("Hastane");
  await button("Model dışı yerleşimler · pembe");
  await wait(1100);
  await $(".sidebar").getByText("Tampon özeti").waitFor();
  await $(".sidebar").getByText("Analizleri temizle").click();
  await click("nav button:nth-child(2)");
  await click('button:has-text("Ana yollar")');
  await button("İstatistikler");
  await wait(700);
  console.log("charts", await $(".recharts-wrapper").count());
  await click("article [title=Kapat]");
  await button("Öznitelik Tablosu");
  for (const k of ["CSV", "GEOJSON", "JSON"]) {
    const [d] = await Promise.all([p.waitForEvent("download"), button(k)]);
    console.log(d.suggestedFilename());
  }
  await click("article [title=Kapat]");
  await title("Karabük merkeze dön");
  await wait(850);
  await title("Vektör haritası PNG");
  await title("Mesafe");
  await p.mouse.click(670, 410);
  await p.mouse.click(750, 490);
  console.log(await $(".notice").innerText());
  await title("Alan");
  await p.mouse.click(670, 410);
  await p.mouse.click(750, 490);
  await p.mouse.click(800, 400);
  assert((await $(".notice").innerText()).includes("ha"));
  await title("Yeni Kurum Ekle");
  await p.mouse.click(700, 450);
  await $("form input").first().fill("Test ÇŞĞİÖÜ");
  await $("form input[name=subcategory]").fill("Hastane");
  await button("Kaydet ve analiz et");
  await $(".detail").waitFor();
  await wait(500);
  await p.reload();
  await p
    .getByText("Test ÇŞĞİÖÜ", { exact: false })
    .first()
    .waitFor({ state: "attached" });
  await title("Tema");
  await p.setViewportSize({ width: 390, height: 844 });
  await p.reload();
  await wait(1500);
  await p.screenshot({ path: "/tmp/mobile.png" });
  assert(await $(".dark").count());
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 390);
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await p.screenshot({ path: "/tmp/end.png" });
  await b.close();
}
