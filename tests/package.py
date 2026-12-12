"""Build a standalone editor bundle without credentials or deployment settings."""
from pathlib import Path
import json
import shutil
import html

source = Path("backend/apps-script")
out = Path("google-setup")
out.mkdir(exist_ok=True)
schema = json.loads(Path("config/form-schema.json").read_text("utf8"))
release = json.loads(Path("config/release.json").read_text("utf8"))
generated = "function schema_() { return " + json.dumps(schema,ensure_ascii=False) + "; }\n"
generated += "function release_() { return " + json.dumps(release) + "; }\n"
bundle = generated + "\n".join(p.read_text("utf8") for p in sorted(source.glob("*.gs")))
(out / "Code.gs").write_text(bundle, encoding="utf8")
shutil.copyfile(source / "appsscript.json",out / "appsscript.json")
template = """<!doctype html><html lang="tr"><meta charset="utf-8">
<title>CreditLab özel kurulum</title>
<style>body{max-width:720px;margin:5vh auto;padding:20px;font:18px/1.6 system-ui;color:#102c46}
button{padding:12px;color:white;background:#087e83;border:none;border-radius:8px;cursor:pointer}
textarea{display:block;width:100%;height:75px;margin:10px 0}</style>
<h1>CreditLab · Özel kurulum</h1>
<p>1. Doğru hesapta <a target="_blank" rel="noopener" href="https://script.google.com/home/projects/create">yeni bir Apps Script projesi</a> açın. Adını CreditLab Pipeline yapın. Var olan bir projeyi kullanmayın.</p>
<p>2. Sol alttaki dişli simgesinden proje ayarlarına girin. appsscript.json dosyasını düzenleyicide göster seçeneğini açın. Düzenleyiciye dönün. Yeni projenin appsscript.json içeriğini aşağıdaki ayarlarla değiştirin ve kaydedin.</p>
<button>Ayarları kopyala</button><textarea readonly>{manifest}</textarea>
<p>3. Yeni projenin Code.gs dosyasındaki boş örneği tümüyle seçin. Aşağıdaki tek kodu yapıştırıp kaydedin.</p>
<button>Kodu kopyala</button><textarea readonly>{code}</textarea>
<p>4. Üstte fonksiyon listesinden setupPipeline seçin ve Çalıştır düğmesine basın. Yalnızca kendi yeni projeniz için uygulamayla kullandığınız dosyalara erişimi onaylayın. Daha geniş izin isterse durun. Günlükteki tablo bağlantısını saklayın.</p>
<p>5. Aynı listeden verifyPipeline çalıştırın. private=true ve enabled=false görürseniz testPrivateWrite işlevini bir kez çalıştırın. Günlükteki sayıları kontrol edin. Dağıtım yapmayın.</p>
<script>document.querySelectorAll("button").forEach(b=>b.onclick=async()=>{
const t=b.nextElementSibling;t.select();try{await navigator.clipboard.writeText(t.value);b.textContent="Kopyalandı"}catch{b.textContent="Ctrl+C ile kopyalayın"}})</script></html>"""
(out / "Kurulum.html").write_text(template.replace("{manifest}",html.escape(
    (out / "appsscript.json").read_text("utf8"))).replace("{code}",html.escape(bundle)),encoding="utf8")
print("Editor bundle ready:",out)
update = template.split("<h1>")[0] + """<h1>CreditLab · Mevcut projeyi güncelle</h1>
<p>1. Mevcut projede Editor → disableSubmissions → Run. Sonra verifyPipeline çalıştırın.
private=true ve enabled=false olmalı. Mevcut Code.gs içeriğini yerel yedek olarak saklayın.</p>
<p>2. Aşağıdaki kodu mevcut Code.gs içine tüm eski içeriğin yerine yapıştırın ve Ctrl+S ile kaydedin.
Manifest, Script Properties ve tabloyu değiştirmeyin. setupPipeline veya testPrivateWrite çalıştırmayın.</p>
<button>Code.gs kodunu kopyala</button><textarea readonly>""" + html.escape(bundle) + """</textarea>
<p>3. verifyPipeline → Run ile satır sayısını kontrol edin. Deploy → Manage deployments → mevcut Web app
→ Edit (kalem) → Version → New version seçin. Description alanına CreditLab backend """ + release["backend_version"] + """
yazıp Deploy düğmesine basın. Yeni uygulama oluşturmayın. Erişim ve adres aynı kalmalı.</p>
<p>4. Sürüm numarasını ve verifyPipeline satırını kaydedin. Yazmayı açmayın.</p>
<script>""" + template.split("<script>")[-1]
(out / "Update.html").write_text(update,encoding="utf8")
