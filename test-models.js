async function list() {
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?key=AIzaSyDal9iyzrJ8Hy4oOpNeUu4elcBL0LHtaFQ");
  const d = await r.json();
  console.log(d);
}
list();
