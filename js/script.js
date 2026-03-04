function getComponents() {
  const response = fetch("assets/data/components.json");
  const data = response.json();
  return data;
}



getComponents().then(data => {
  console.log(data.cpu);
});
