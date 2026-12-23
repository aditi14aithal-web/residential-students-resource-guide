import type { HostelData, RecordOf, Role, Section, Summary, User } from '../types'

/** The website uses one of two storages with the same operations. */
export interface Storage {
  kind: 'server' | 'browser'
  summary(): Promise<Summary>
  signIn(email: string, role: Role): Promise<User>
  load(user: User): Promise<HostelData>
  save<S extends Section>(user: User, section: S, record: RecordOf<S>): Promise<void>
  remove(user: User, section: Section, id: string): Promise<void>
}
