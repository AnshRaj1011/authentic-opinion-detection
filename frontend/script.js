let rankingData = [];

async function analyzeFeedback() {
  const userId    = document.getElementById("userId").value;
  const productId = document.getElementById("productId").value;
  const feedback  = document.getElementById("feedback").value.trim();

  if (!userId || !productId || !feedback) {
    alert("Please fill all fields");
    return;
  }

  try {
    const response = await fetch("http://127.0.0.1:3000/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, productId, feedback })
    });

    const data = await response.json();

    document.getElementById("score").innerText       = data.score + "%";
    document.getElementById("result").innerText      = data.result;
    document.getElementById("signal").innerText      = data.signal;
    document.getElementById("avgScore").innerText    = data.averageScore.toFixed(2);
    document.getElementById("progressBar").style.width = data.score + "%";

    const result = document.getElementById("result");
    if (data.result === "Genuine")         result.style.color = "#16a34a";
    else if (data.result === "Suspicious") result.style.color = "#ea580c";
    else                                   result.style.color = "#dc2626";

    loadRanking();
  } catch (error) {
    console.log(error);
    alert("Cannot connect to server. Make sure the API is running on port 3000.");
  }
}

async function loadRanking() {
  try {
    const response = await fetch("http://127.0.0.1:3000/ranking");
    rankingData = await response.json();
    showRanking();
  } catch (error) {
    console.log(error);
  }
}

function showRanking() {
  const table = document.getElementById("rankingBody");
  table.innerHTML = "";

  for (let i = 0; i < rankingData.length; i++) {
    let medal = "";
    if (i === 0)      medal = "🥇 ";
    else if (i === 1) medal = "🥈 ";
    else if (i === 2) medal = "🥉 ";

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${medal}${i + 1}</td>
      <td>${rankingData[i].productId}</td>
      <td>${rankingData[i].averageScore.toFixed(2)}</td>
    `;
    table.appendChild(row);
  }
}

window.onload = function () {
  loadRanking();
};
