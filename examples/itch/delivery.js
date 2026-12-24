const inspector = document.querySelector("dialog");
for (const opener of document.querySelectorAll('[aria-haspopup="dialog"]')) {
  opener.addEventListener("click", () => {
    inspector.showModal();
    inspector.scrollTop = 0;
  });
}
document.querySelector("#small").addEventListener("change", event => {
  inspector.querySelector("figure").classList.toggle("compact", event.target.checked);
});

const scenes = {
  dock: ["Three panes aboard", "The last pane is still cooling."],
  early: ["Three windows glow", "The roof lantern stays dark."],
  full: ["Four windows glow", "A full boat lights the roof lantern, too."]
};
const run = document.querySelector("#run");
const send = document.querySelector("#send");
const wait = document.querySelector("#wait");
const again = document.querySelector("#again");

function showScene(name) {
  const choosing = name === "dock";
  for (const id of Object.keys(scenes)) {
    document.getElementById(id).hidden = name !== id;
  }
  run.hidden = true;
  document.querySelector(".turn").hidden = false;
  document.querySelector("#choices").hidden = !choosing;
  again.hidden = choosing;
  document.querySelector("#headline").textContent = scenes[name][0];
  document.querySelector("#detail").textContent = scenes[name][1];
  const action = choosing ? send : again;
  action.focus({ preventScroll: true });
  // Keep the roof lantern in view along with the choice whenever both fit.
  const frame = document.querySelector(".frame");
  const bounds = frame.getBoundingClientRect();
  if (bounds.height > window.innerHeight) {
    action.scrollIntoView({ block: "nearest" });
  } else if (bounds.top < 0 || bounds.bottom > window.innerHeight) {
    frame.scrollIntoView({ block: "center" });
  }
}

run.addEventListener("click", () => showScene("dock"));
send.addEventListener("click", () => showScene("early"));
wait.addEventListener("click", () => showScene("full"));
again.addEventListener("click", () => showScene("dock"));
