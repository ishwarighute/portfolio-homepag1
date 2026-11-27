const { performance } = require("perf_hooks");

function generateRandomArray(size, min = -100000, max = 100000) {
  const arr = new Array(size);
  for (let i = 0; i < size; i++) {
    arr[i] = Math.floor(Math.random() * (max - min + 1)) + min;
  }
  return arr;
}

// 1. Bubble Sort with early-exit optimization
function bubbleSort(input) {
  const arr = [...input];
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return arr;
}

// 2. Insertion Sort
function insertionSort(input) {
  const arr = [...input];
  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
  return arr;
}

// 3. Quicksort with Lomuto / Hoare-style recursive partitioning
function partition(arr, low, high) {
  // Choose middle element as pivot to avoid worst-case on sorted/near-sorted data
  const mid = Math.floor((low + high) / 2);
  [arr[mid], arr[high]] = [arr[high], arr[mid]];

  const pivot = arr[high];
  let i = low - 1;

  for (let j = low; j < high; j++) {
    if (arr[j] <= pivot) {
      i++;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
  return i + 1;
}

function quickSortRecursive(arr, low = 0, high = arr.length - 1) {
  if (low < high) {
    const pivotIndex = partition(arr, low, high);
    quickSortRecursive(arr, low, pivotIndex - 1);
    quickSortRecursive(arr, pivotIndex + 1, high);
  }
  return arr;
}

function quickSort(input) {
  return quickSortRecursive([...input], 0, input.length - 1);
}

function isSorted(arr) {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i - 1] > arr[i]) return false;
  }
  return true;
}

function measureSort(sortFn, baseArray) {
  const copy = [...baseArray];
  const start = performance.now();
  const sorted = sortFn(copy);
  const end = performance.now();

  if (!isSorted(sorted)) {
    throw new Error(`${sortFn.name} failed to sort array of size ${baseArray.length}`);
  }
  return Number((end - start).toFixed(3));
}

function runBenchmark(sizes = [1000, 5000, 10000]) {
  const results = sizes.map((size) => {
    const dataset = generateRandomArray(size);
    return {
      "Array Size": size,
      "Bubble Sort (ms)": measureSort(bubbleSort, dataset),
      "Insertion Sort (ms)": measureSort(insertionSort, dataset),
      "Quicksort (ms)": measureSort(quickSort, dataset),
    };
  });

  console.log("\n=== Sorting Performance Comparison ===");
  console.table(results);

  console.log("\n=== Conclusions ===");
  console.log(
    "1. Quicksort averages O(n log n) time by dividing arrays recursively around a pivot, staying fast even at 10,000+ elements."
  );
  console.log(
    "2. Bubble Sort and Insertion Sort both have O(n^2) worst- and average-case complexity, causing runtime to grow roughly 4x when array size doubles."
  );
  console.log(
    "3. Insertion Sort generally beats Bubble Sort on random and nearly-sorted arrays because it shifts elements directly rather than performing repeated adjacent swaps."
  );
  console.log(
    "4. Quicksort can still degrade to O(n^2) in adversarial/degenerate cases, though picking a non-edge pivot helps prevent common pitfalls."
  );
}

runBenchmark();