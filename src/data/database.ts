export const databaseName = 'bms-residential-resource-guide'

interface CampusRecord {
  id: string
  institution: string
  location: string
  state: string
  country: string
  hostelName: string
}

const stores = [
  'campus',
  'users',
  'complaints',
  'leaves',
  'laundry',
  'notices',
  'events',
  'posts',
  'menu',
  'hostels',
  'people',
]

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)

    request.onupgradeneeded = () => {
      const database = request.result
      stores.forEach((store) => {
        if (!database.objectStoreNames.contains(store)) {
          database.createObjectStore(store, { keyPath: 'id' })
        }
      })
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function seedDatabase(data: {
  users: unknown[]
  complaints: unknown[]
  leaves: unknown[]
  laundry: unknown[]
  notices: unknown[]
  events: unknown[]
  posts: unknown[]
  menu: unknown[]
}) {
  const database = await openDatabase()
  const transaction = database.transaction(stores, 'readwrite')

  const campus: CampusRecord = {
    id: 'bmsce-bangalore',
    institution: 'BMS College of Engineering',
    location: 'Bangalore',
    state: 'Karnataka',
    country: 'India',
    hostelName: 'BMS Residential Hostel',
  }

  const records: Record<string, unknown[]> = {
    campus: [campus],
    users: data.users,
    complaints: data.complaints,
    leaves: data.leaves,
    laundry: data.laundry,
    notices: data.notices,
    events: data.events,
    posts: data.posts,
    menu: data.menu,
  }

  Object.entries(records).forEach(([storeName, recordsInStore]) => {
    const store = transaction.objectStore(storeName)
    recordsInStore.forEach((record) => store.put(record))
  })

  return new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error)
    }
  })
}

export async function getDatabaseCollection<T>(storeName: string): Promise<T[]> {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly')
    const request = transaction.objectStore(storeName).getAll()

    request.onsuccess = () => {
      database.close()
      resolve(request.result as T[])
    }
    request.onerror = () => {
      database.close()
      reject(request.error)
    }
  })
}

export async function putDatabaseRecord(storeName: string, record: { id: string }) {
  const database = await openDatabase()

  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).put(record)

    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error)
    }
  })
}

export async function deleteDatabaseRecord(storeName: string, id: string) {
  const database = await openDatabase()

  return new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    transaction.objectStore(storeName).delete(id)

    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error)
    }
  })
}
