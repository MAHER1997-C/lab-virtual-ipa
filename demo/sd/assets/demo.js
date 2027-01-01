// Satu konfigurasi untuk semua tautan pembelian di demo SD.
const PURCHASE_URL = 'https://lynk.id/mahardika97/nw5ork4496mg';
const catalog = document.getElementById('demo-catalog');
const openCatalog = document.getElementById('demo-full-access');
document.querySelectorAll('[data-purchase]').forEach(link => { link.href = PURCHASE_URL; });
openCatalog.addEventListener('click', () => catalog.showModal());
document.getElementById('demo-catalog-close').addEventListener('click', () => catalog.close());
document.querySelectorAll('[data-demo-module]').forEach(button => button.addEventListener('click', () => { catalog.close(); window.switchModule(button.dataset.demoModule); }));
catalog.addEventListener('click', event => { if (event.target === catalog) catalog.close(); });
catalog.addEventListener('close', () => openCatalog.focus());


openCatalog.textContent='Semua modul';
if (!catalog.open) catalog.showModal();
