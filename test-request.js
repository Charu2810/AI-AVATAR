const content = "Explain Newton's first law of motion.";
fetch("http://localhost:3000/api/ai/analyze-material", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ content })
})
.then(r => r.json())
.then(console.log)
.catch(console.error);
