const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

// dataset words
const genuineWords = [
  "good","excellent","amazing","nice","quality","great","perfect",
  "happy","love","authentic","reliable","durable","recommended",
  "trustworthy","verified","dependable","efficient","premium",
  "valuable","credible","genuine","outstanding","impressive",
  "effective","satisfactory"
];
const fakeWords = [
  "fake","bad","worst","poor","fraud","scam","cheap","waste",
  "terrible","broken","counterfeit","misleading","spam",
  "deceptive","fraudulent","questionable","duplicate",
  "artificial","manipulated","unverified"
];

// duplicate review detection
const reviewHistory = new Set();

// product statistics
let productStats = {};

// quick sort
function quickSort(arr, low, high) {
  if (low >= high) return;
  let i = low;
  let j = high;
  let pivot = arr[Math.floor((low + high) / 2)];
  while (i <= j) {
    while (arr[i] < pivot) i++;
    while (arr[j] > pivot) j--;
    if (i <= j) {
      [arr[i], arr[j]] = [arr[j], arr[i]];
      i++;
      j--;
    }
  }
  if (low < j) quickSort(arr, low, j);
  if (i < high) quickSort(arr, i, high);
}

// binary search
function binarySearch(arr, target) {
  let left = 0;
  let right = arr.length - 1;
  while (left <= right) {
    let mid = Math.floor((left + right) / 2);
    if (arr[mid] === target) return true;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return false;
}

// frequency count
function countWord(words, target) {
  let count = 0;
  for (let i = 0; i < words.length; i++) {
    if (words[i] === target) count++;
  }
  return count;
}

// KMP
function buildLPS(pattern) {
  const lps = new Array(pattern.length).fill(0);
  let len = 0;
  let i = 1;
  while (i < pattern.length) {
    if (pattern[i] === pattern[len]) {
      len++;
      lps[i] = len;
      i++;
    } else {
      if (len !== 0) len = lps[len - 1];
      else { lps[i] = 0; i++; }
    }
  }
  return lps;
}

function KMP(text, pattern) {
  const lps = buildLPS(pattern);
  let i = 0;
  let j = 0;
  while (i < text.length) {
    if (text[i] === pattern[j]) { i++; j++; }
    if (j === pattern.length) return true;
    else if (i < text.length && text[i] !== pattern[j]) {
      if (j !== 0) j = lps[j - 1];
      else i++;
    }
  }
  return false;
}

// Rabin Karp
function rabinKarp(text, pattern) {
  const n = text.length;
  const m = pattern.length;
  if (m > n) return false;
  const d = 256;
  const q = 101;
  let h = 1;
  for (let i = 0; i < m - 1; i++) h = (h * d) % q;
  let p = 0;
  let t = 0;
  for (let i = 0; i < m; i++) {
    p = (d * p + pattern.charCodeAt(i)) % q;
    t = (d * t + text.charCodeAt(i)) % q;
  }
  for (let i = 0; i <= n - m; i++) {
    if (p === t) {
      let match = true;
      for (let j = 0; j < m; j++) {
        if (text[i + j] !== pattern[j]) { match = false; break; }
      }
      if (match) return true;
    }
    if (i < n - m) {
      t = (d * (t - text.charCodeAt(i) * h) + text.charCodeAt(i + m)) % q;
      if (t < 0) t += q;
    }
  }
  return false;
}

// merge sort
function merge(left, right) {
  let result = [];
  while (left.length && right.length) {
    if (left[0].averageScore > right[0].averageScore) result.push(left.shift());
    else result.push(right.shift());
  }
  return result.concat(left, right);
}

function mergeSort(arr) {
  if (arr.length <= 1) return arr;
  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));
  return merge(left, right);
}

// sort datasets
quickSort(genuineWords, 0, genuineWords.length - 1);
quickSort(fakeWords, 0, fakeWords.length - 1);

// analyze review
app.post("/analyze", (req, res) => {
  const userId = req.body.userId;
  const productId = req.body.productId;
  let feedback = req.body.feedback || "";
  feedback = feedback.toLowerCase();

  let words = feedback.split(/\s+/).filter(word => word !== "");
  if (words.length > 0) quickSort(words, 0, words.length - 1);

  let score = 50;
  let signals = 0;

  for (let i = 0; i < words.length; i++) {
    const freq = countWord(words, words[i]);
    if (freq > 2) { score -= (freq - 2) * 5; signals++; }
    if (binarySearch(genuineWords, words[i])) score += 10;
    if (binarySearch(fakeWords, words[i])) { score -= 15; signals++; }
  }

  if (words.length < 3) { score -= 10; signals++; }

  if (reviewHistory.has(feedback)) { score -= 20; signals += 2; }
  reviewHistory.add(feedback);

  const positivePhrases = ["highly recommended", "worth buying"];
  for (let phrase of positivePhrases) {
    if (KMP(feedback, phrase)) score += 15;
  }

  const suspiciousPhrases = ["fake product", "poor quality", "scam seller"];
  for (let phrase of suspiciousPhrases) {
    if (rabinKarp(feedback, phrase)) { score -= 15; signals++; }
  }

  if (score > 100) score = 100;
  if (score < 0) score = 0;

  let result = "Genuine";
  if (score < 40) result = "Fake";
  else if (score < 75) result = "Suspicious";

  let signal = "None";
  if (signals === 1) signal = "Low";
  else if (signals === 2) signal = "Medium";
  else if (signals >= 3) signal = "High";

  if (!productStats[productId]) {
    productStats[productId] = { totalReviews: 0, totalScore: 0 };
  }
  productStats[productId].totalReviews++;
  productStats[productId].totalScore += score;

  const averageScore =
    productStats[productId].totalScore / productStats[productId].totalReviews;

  res.json({ userId, productId, score, result, signal, averageScore });
});

// ranking
app.get("/ranking", (req, res) => {
  let ranking = [];
  for (let id in productStats) {
    ranking.push({
      productId: id,
      averageScore: productStats[id].totalScore / productStats[id].totalReviews
    });
  }
  ranking = mergeSort(ranking);
  res.json(ranking);
});

// start server
app.listen(3000, () => {
  console.log("Server Running On Port 3000");
});
