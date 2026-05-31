#include <iostream>
#include <fstream>
#include <string>
#include <unordered_set>
using namespace std;

struct Feedback {
    int userId;
    int productId;
    string text;
    int score;
    string result;
    string signal;
};

struct ProductStat {
    int productId;
    int totalReviews;
    int genuineReviews;
    int suspiciousReviews;
    int fakeReviews;
    double averageScore;
};

// MEMBER 1 : DATA HANDLING
int loadWords(string filename, string arr[]) {
    ifstream file(filename);
    string word;
    int count = 0;
    while (file >> word && count < 500) {
        arr[count++] = word;
    }
    return count;
}

string cleanText(string s) {
    string res = "";
    for (int i = 0; i < (int)s.length(); i++) {
        char ch = s[i];
        if (ch >= 'A' && ch <= 'Z') ch += 32;
        if ((ch >= 'a' && ch <= 'z') || ch == ' ') res += ch;
    }
    return res;
}

// MEMBER 2 : FEATURE EXTRACTION
int splitWords(string txt, string words[]) {
    string w = "";
    int count = 0;
    for (int i = 0; i < (int)txt.length(); i++) {
        if (txt[i] != ' ') w += txt[i];
        else {
            if (!w.empty()) { words[count++] = w; w = ""; }
        }
    }
    if (!w.empty()) words[count++] = w;
    return count;
}

// QUICK SORT
void quickSort(string arr[], int low, int high) {
    if (low >= high) return;
    int i = low;
    int j = high;
    string pivot = arr[(low + high) / 2];
    while (i <= j) {
        while (arr[i] < pivot) i++;
        while (arr[j] > pivot) j--;
        if (i <= j) { swap(arr[i], arr[j]); i++; j--; }
    }
    if (low < j) quickSort(arr, low, j);
    if (i < high) quickSort(arr, i, high);
}

// BINARY SEARCH
bool binarySearch(string arr[], int size, string target) {
    int left = 0;
    int right = size - 1;
    while (left <= right) {
        int mid = (left + right) / 2;
        if (arr[mid] == target) return true;
        if (arr[mid] < target) left = mid + 1;
        else right = mid - 1;
    }
    return false;
}

// FREQUENCY COUNT
int countWord(string words[], int size, string target) {
    int count = 0;
    for (int i = 0; i < size; i++) {
        if (words[i] == target) count++;
    }
    return count;
}

// KMP
void buildLPS(string pat, int lps[]) {
    int len = 0;
    lps[0] = 0;
    int i = 1;
    while (i < (int)pat.length()) {
        if (pat[i] == pat[len]) { len++; lps[i] = len; i++; }
        else {
            if (len != 0) len = lps[len - 1];
            else { lps[i] = 0; i++; }
        }
    }
}

bool KMPsearch(string text, string pattern) {
    if (pattern.empty()) return false;
    int lps[200];
    buildLPS(pattern, lps);
    int i = 0;
    int j = 0;
    while (i < (int)text.length()) {
        if (text[i] == pattern[j]) { i++; j++; }
        if (j == (int)pattern.length()) return true;
        else if (i < (int)text.length() && text[i] != pattern[j]) {
            if (j != 0) j = lps[j - 1];
            else i++;
        }
    }
    return false;
}

// RABIN KARP
bool rabinKarp(string text, string pattern) {
    int n = text.length();
    int m = pattern.length();
    if (m == 0 || m > n) return false;
    const int d = 256;
    const int q = 101;
    int h = 1;
    for (int i = 0; i < m - 1; i++) h = (h * d) % q;
    int p = 0;
    int t = 0;
    for (int i = 0; i < m; i++) {
        p = (d * p + pattern[i]) % q;
        t = (d * t + text[i]) % q;
    }
    for (int i = 0; i <= n - m; i++) {
        if (p == t) {
            bool match = true;
            for (int j = 0; j < m; j++) {
                if (text[i + j] != pattern[j]) { match = false; break; }
            }
            if (match) return true;
        }
        if (i < n - m) {
            t = (d * (t - text[i] * h) + text[i + m]) % q;
            if (t < 0) t += q;
        }
    }
    return false;
}

// MERGE SORT FOR PRODUCT RANKING
void merge(ProductStat arr[], int l, int m, int r) {
    int n1 = m - l + 1;
    int n2 = r - m;
    ProductStat L[100], R[100];
    for (int i = 0; i < n1; i++) L[i] = arr[l + i];
    for (int j = 0; j < n2; j++) R[j] = arr[m + 1 + j];
    int i = 0, j = 0, k = l;
    while (i < n1 && j < n2) {
        if (L[i].averageScore >= R[j].averageScore) arr[k++] = L[i++];
        else arr[k++] = R[j++];
    }
    while (i < n1) arr[k++] = L[i++];
    while (j < n2) arr[k++] = R[j++];
}

void mergeSort(ProductStat arr[], int l, int r) {
    if (l < r) {
        int m = (l + r) / 2;
        mergeSort(arr, l, m);
        mergeSort(arr, m + 1, r);
        merge(arr, l, m, r);
    }
}

// REVIEW HISTORY HASHING
unordered_set<string> reviewHistory;

// GREEDY SCORING
int calculateScore(Feedback &f, string genuine[], int gSize, string fake[], int fSize) {
    string words[200];
    int n = splitWords(f.text, words);
    if (n > 0) quickSort(words, 0, n - 1);

    int score = 50;
    int signals = 0;

    for (int i = 0; i < n; i++) {
        int freq = countWord(words, n, words[i]);
        if (freq > 2) { score -= (freq - 2) * 5; signals++; }
        if (binarySearch(genuine, gSize, words[i])) score += 10;
        if (binarySearch(fake, fSize, words[i])) { score -= 15; signals++; }
    }

    if (n < 3) { score -= 10; signals++; }

    if (reviewHistory.find(f.text) != reviewHistory.end()) {
        score -= 20;
        signals += 2;
        cout << "\nDuplicate Review Detected!\n";
    }
    reviewHistory.insert(f.text);

    string kmpPhrases[] = { "highly recommended", "worth buying" };
    string rkPhrases[]  = { "fake product", "poor quality", "scam seller" };

    for (string p : kmpPhrases) {
        if (KMPsearch(f.text, p)) score += 15;
    }
    for (string p : rkPhrases) {
        if (rabinKarp(f.text, p)) { score -= 15; signals++; }
    }

    if (score > 100) score = 100;
    if (score < 0)   score = 0;

    if (score >= 75)      f.result = "Genuine";
    else if (score >= 40) f.result = "Suspicious";
    else                  f.result = "Fake";

    if (signals >= 3)    f.signal = "High";
    else if (signals == 2) f.signal = "Medium";
    else if (signals == 1) f.signal = "Low";
    else                   f.signal = "None";

    return score;
}

// DISPLAY
void show(Feedback f) {
    cout << "\n========== ANALYSIS RESULT ==========\n";
    cout << "User ID      : " << f.userId    << endl;
    cout << "Product ID   : " << f.productId << endl;
    cout << "Feedback     : " << f.text      << endl;
    cout << "Score        : " << f.score     << endl;
    cout << "Result       : " << f.result    << endl;
    cout << "Signal Level : " << f.signal    << endl;
}

// MAIN
int main() {
    string genuine[500];
    string fake[500];
    int gSize = loadWords("genuine.txt", genuine);
    int fSize = loadWords("fake.txt", fake);

    if (gSize > 0) quickSort(genuine, 0, gSize - 1);
    if (fSize > 0) quickSort(fake,    0, fSize - 1);

    Feedback f;
    cout << "User ID: ";
    cin >> f.userId;
    cout << "Product ID: ";
    cin >> f.productId;
    cin.ignore();
    cout << "Enter Feedback: ";
    getline(cin, f.text);

    f.text  = cleanText(f.text);
    f.score = calculateScore(f, genuine, gSize, fake, fSize);
    show(f);

    return 0;
}
