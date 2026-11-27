export default /*html*/ `
<div class="progressbar-container">
    <p class="progress-label">
        <span class="content-label">
          <slot></slot>
        </span>
        <strong class="progress-percent"></strong>
    </p>
    <div class="progress d-inline-flex">
        <div class="progress-bar" style="width: 0%;" role="progressbar" aria-valuenow="0"></div>
    </div>
</div>
`;
