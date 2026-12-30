const $ = (id) => document.getElementById(id),
  canvas = $("frame"),
  ctx = canvas.getContext("2d"),
  video = document.querySelector("video");
let model,
  stream,
  run = 0,
  ready = false;
ctx.fillStyle = "#813d23";
ctx.font = "20px system-ui";
ctx.fillText("Your preview appears here", 74, 205);
function draw(img, w, h) {
  const size = Math.min(w, h);
  ctx.drawImage(
    img,
    (w - size) / 2,
    (h - size) / 2,
    size,
    size,
    0,
    0,
    400,
    400,
  );
}
async function predict(id) {
  if (!model) return;
  const scores = (await model.predict(canvas)).sort(
    (a, b) => b.probability - a.probability,
  );
  if (id !== run) return;
  $("score").textContent =
    scores[0].probability < 0.7 ? "Uncertain" : scores[0].className;
  $("results").replaceChildren(
    ...scores.map((x) => {
      const row = document.createElement("p"),
        bar = document.createElement("progress");
      bar.max = 1;
      bar.value = x.probability;
      row.textContent =
        x.className + " · " + (x.probability * 100).toFixed(1) + "%";
      row.append(bar);
      return row;
    }),
  );
}
async function load() {
  $("retry").hidden = true;
  try {
    model = await tmImage.load("assets/model.json", "assets/metadata.json");
    $("score").textContent = "Ready for a photo";
    if (ready) await predict(run);
  } catch {
    $("score").textContent = "Run python start.py to prepare the model.";
    $("retry").hidden = false;
  }
}
function stop() {
  run++;
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
  video.srcObject = null;
}
$("photo").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  stop();
  let id = run;
  try {
    const img = await createImageBitmap(file);
    if (id === run) {
      draw(img, img.width, img.height);
      ready = true;
      await predict(id);
    }
    img.close();
  } catch {
    $("score").textContent = "Try a different JPEG or PNG.";
  }
};
$("camera").onclick = async () => {
  stop();
  const id = run;
  try {
    let next = await navigator.mediaDevices.getUserMedia({ video: true });
    if (run !== id) {
      next.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = next;
    video.srcObject = stream;
    await video.play();
    while (stream && id === run) {
      draw(video, video.videoWidth, video.videoHeight);
      ready = true;
      await predict(id);
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  } catch {
    if (id === run) {
      stop();
      $("score").textContent = "Camera unavailable. Try uploading a photo.";
    }
  }
};
$("stop").onclick = stop;
window.addEventListener("pagehide", stop);
$("retry").onclick = load;
load();
