(function () {
  var openers = new WeakMap();

  document.querySelectorAll("[data-game-dialog]").forEach(function (button) {
    button.addEventListener("click", function () {
      var dialog = document.getElementById(button.getAttribute("data-game-dialog"));
      if (!dialog || typeof dialog.showModal !== "function") return;
      openers.set(dialog, button);
      dialog.showModal();
    });
  });

  document.querySelectorAll(".game-dialog").forEach(function (dialog) {
    var close = dialog.querySelector(".game-dialog__close");
    if (close) {
      close.addEventListener("click", function () {
        dialog.close();
      });
    }

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", function () {
      var opener = openers.get(dialog);
      if (opener) opener.focus();
    });
  });
})();
