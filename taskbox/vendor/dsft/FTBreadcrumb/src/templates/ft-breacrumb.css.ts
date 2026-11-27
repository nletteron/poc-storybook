export default /*css*/ `
:host(.loading) {
  display: none;
}
:host(.dark) .breadcrumb-desktop {
  --ft--color-text-color: #fff;
}
:host(.dark) .breadcrumb-desktop .breadcrumb-text {
    color: var(--ft--color-text-color);
}
:host(.dark) a:active {
    color: var(--ft--color-text-color);
}
:host(.dark) .breadcrumb-desktop .breadcrumb-item:before {
    background-color: var(--ft--color-text-color);
}`;
