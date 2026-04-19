const DB_NAME = 'factoryms_v1'
const DB_VERSION = 1

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)

    req.onupgradeneeded = (e) => {
      const db = e.target.result

      if (!db.objectStoreNames.contains('customers')) {
        db.createObjectStore('customers', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('transactions')) {
        const s = db.createObjectStore('transactions', { keyPath: 'id' })
        s.createIndex('by_customer', 'customerId', { unique: false })
      }
      if (!db.objectStoreNames.contains('expenses')) {
        const s = db.createObjectStore('expenses', { keyPath: 'id' })
        s.createIndex('by_date', 'date', { unique: false })
      }
      if (!db.objectStoreNames.contains('materials')) {
        db.createObjectStore('materials', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('materialMovements')) {
        const s = db.createObjectStore('materialMovements', { keyPath: 'id' })
        s.createIndex('by_material', 'materialId', { unique: false })
      }
      if (!db.objectStoreNames.contains('workers')) {
        db.createObjectStore('workers', { keyPath: 'id' })
      }
      if (!db.objectStoreNames.contains('workerTransactions')) {
        const s = db.createObjectStore('workerTransactions', { keyPath: 'id' })
        s.createIndex('by_worker', 'workerId', { unique: false })
      }
    }

    req.onsuccess = () => resolve(req.result)
    req.onerror  = () => reject(req.error)
  })
}

function tx(db, store, mode, fn) {
  return new Promise((resolve, reject) => {
    const t   = db.transaction(store, mode)
    const obj = t.objectStore(store)
    const req = fn(obj)
    req.onsuccess = () => resolve(req.result)
    req.onerror   = () => reject(req.error)
  })
}

export async function getAll(store) {
  const db = await openDB()
  return tx(db, store, 'readonly', (s) => s.getAll())
}

export async function get(store, id) {
  const db = await openDB()
  return tx(db, store, 'readonly', (s) => s.get(id))
}

export async function add(store, data) {
  const record = { ...data, id: data.id ?? crypto.randomUUID(), createdAt: data.createdAt ?? Date.now() }
  const db = await openDB()
  await tx(db, store, 'readwrite', (s) => s.put(record))
  return record
}

export async function update(store, data) {
  const db = await openDB()
  await tx(db, store, 'readwrite', (s) => s.put(data))
  return data
}

export async function remove(store, id) {
  const db = await openDB()
  return tx(db, store, 'readwrite', (s) => s.delete(id))
}

export async function getByIndex(store, indexName, value) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const t    = db.transaction(store, 'readonly')
    const obj  = t.objectStore(store)
    const idx  = obj.index(indexName)
    const req  = idx.getAll(value)
    req.onsuccess = () => resolve(req.result)
    req.onerror   = () => reject(req.error)
  })
}

export async function clearStore(store) {
  const db = await openDB()
  return tx(db, store, 'readwrite', (s) => s.clear())
}
