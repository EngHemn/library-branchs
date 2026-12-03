import { fakeBills, type FakeBillRecord } from "@/data/fake/fakeBills"

function cloneBillRecord(record: FakeBillRecord): FakeBillRecord {
  return {
    ...record,
    addedBy: { ...record.addedBy },
    items: record.items.map((item) => ({ ...item })),
  }
}

let billRecords: FakeBillRecord[] = fakeBills.map(cloneBillRecord)

export function getBillRecordsSnapshot(): FakeBillRecord[] {
  return billRecords.map(cloneBillRecord)
}

export function findBillRecordById(billId: string): FakeBillRecord | undefined {
  const record = billRecords.find((item) => item.id === billId)
  return record ? cloneBillRecord(record) : undefined
}

export function prependBillRecord(record: FakeBillRecord): void {
  billRecords = [cloneBillRecord(record), ...billRecords]
}

export function replaceBillRecord(record: FakeBillRecord): void {
  billRecords = billRecords.map((item) =>
    item.id === record.id ? cloneBillRecord(record) : item
  )
}

export function removeBillRecord(billId: string): void {
  billRecords = billRecords.filter((item) => item.id !== billId)
}

export function renameCompanyOnBills(companyId: string, companyName: string): void {
  billRecords = billRecords.map((item) =>
    item.companyId === companyId ? { ...item, companyName } : item
  )
}
