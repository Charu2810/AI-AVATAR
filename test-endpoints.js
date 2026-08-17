async function test() {
  console.log("Testing analyze-material...");
  const res = await fetch("http://localhost:3000/api/ai/analyze-material", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: "Neural networks are machine learning models inspired by the human brain." })
  });
  const data = await res.json();
  console.log("Analyze Material Output:", JSON.stringify(data, null, 2));

  console.log("Testing generate-script...");
  const scriptRes = await fetch("http://localhost:3000/api/ai/generate-script", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lessonStructure: data, sectionId: "s1" })
  });
  const scriptData = await scriptRes.json();
  console.log("Generate Script Output:", JSON.stringify(scriptData, null, 2));
}

test().catch(console.error);
