const DB_NAME = "XeroxPrintDB";
const DB_VERSION = 2;
const STORE_JOBS = "printJobs";
const STORE_TOTAL = "totals";

let db;

function openDB(callback) {
  const request = indexedDB.open(DB_NAME, DB_VERSION);

  request.onupgradeneeded = (e) => {
    db = e.target.result;

    if (!db.objectStoreNames.contains(STORE_JOBS)) {
      db.createObjectStore(STORE_JOBS, { keyPath: "id" });
    }

    if (!db.objectStoreNames.contains(STORE_TOTAL)) {
      const totalStore = db.createObjectStore(STORE_TOTAL, { keyPath: "key" });
      totalStore.put({ key: "currentTotal", value: 0 });
    }
  };

  request.onsuccess = (e) => {
    db = e.target.result;
    if (callback) callback();
  };

  request.onerror = (e) => {
    console.error("IndexedDB error:", e.target.errorCode);
  };
}

function saveJob(job, callback) {
  const tx = db.transaction(STORE_JOBS, "readwrite");
  const store = tx.objectStore(STORE_JOBS);
  store.put(job).onsuccess = () => {
    if (callback) callback();
  };
}

function getAllJobs(callback) {
  const tx = db.transaction(STORE_JOBS, "readonly");
  const store = tx.objectStore(STORE_JOBS);
  const request = store.getAll();
  request.onsuccess = () => {
    callback(request.result);
  };
}

function getJob(id, callback) {
  const tx = db.transaction(STORE_JOBS, "readonly");
  const store = tx.objectStore(STORE_JOBS);
  const request = store.get(id);
  request.onsuccess = () => {
    callback(request.result);
  };
}

function deleteJob(id, callback) {
  const tx = db.transaction(STORE_JOBS, "readwrite");
  const store = tx.objectStore(STORE_JOBS);
  const request = store.delete(id);
  request.onsuccess = () => {
    if (callback) callback();
  };
}

function getTotal(callback) {
  const tx = db.transaction(STORE_TOTAL, "readonly");
  const store = tx.objectStore(STORE_TOTAL);
  const request = store.get("currentTotal");
  request.onsuccess = () => {
    const result = request.result;
    callback(result ? result.value : 0);
  };
}

function updateTotal(amount, callback) {
  getTotal((current) => {
    const newTotal = current + amount;
    const tx = db.transaction(STORE_TOTAL, "readwrite");
    const store = tx.objectStore(STORE_TOTAL);
    store.put({ key: "currentTotal", value: newTotal });
    tx.oncomplete = () => {
      if (callback) callback(newTotal);
    };
  });
}

// New function to directly set total to a specific amount
function setTotal(amount, callback) {
  const tx = db.transaction(STORE_TOTAL, "readwrite");
  const store = tx.objectStore(STORE_TOTAL);
  store.put({ key: "currentTotal", value: amount });
  tx.oncomplete = () => {
    if (callback) callback(amount);
  };
}

function clearTotal(callback) {
  const tx = db.transaction(STORE_TOTAL, "readwrite");
  const store = tx.objectStore(STORE_TOTAL);
  store.put({ key: "currentTotal", value: 0 });
  tx.oncomplete = () => {
    if (callback) callback();
  };
}
