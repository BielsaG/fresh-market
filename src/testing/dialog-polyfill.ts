/**
 * jsdom (environnement des tests) n'implémente pas showModal() / close() de <dialog>.
 * À appeler dans le beforeEach des specs qui ouvrent une ConfirmDialog.
 */
export function polyfillDialog(): void {
  const proto = HTMLDialogElement.prototype;
  proto.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  };
}
