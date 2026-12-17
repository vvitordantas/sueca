// Registro do service worker e botão "Instalar app".

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js'));
}

(() => {
  const botao = document.getElementById('btn-instalar');
  const instalado = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (instalado) return;

  // Chrome, Edge e Android: o navegador avisa quando o app pode ser instalado.
  let pedido = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    pedido = e;
    botao.hidden = false;
  });
  window.addEventListener('appinstalled', () => { botao.hidden = true; pedido = null; });

  // iPhone e iPad: não há aviso automático; mostramos como instalar pelo Safari.
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) botao.hidden = false;

  botao.addEventListener('click', async () => {
    if (pedido) {
      pedido.prompt();
      await pedido.userChoice;
      pedido = null;
      botao.hidden = true;
    } else {
      document.getElementById('dlg-instalar').showModal();
    }
  });
})();
