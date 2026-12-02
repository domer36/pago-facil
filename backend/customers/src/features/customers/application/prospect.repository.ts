import type {
  CreateProspectInput,
  Prospect,
  UpdateProspectInput,
} from '../domain/prospect.js';

export const PROSPECT_REPOSITORY = Symbol('PROSPECT_REPOSITORY');

export interface ProspectRepository {
  findActive(
    search: string | undefined,
    ownerId: string,
    includeAllOwners: boolean,
  ): Promise<Prospect[]>;
  findActiveById(
    id: string,
    ownerId: string,
    includeAllOwners: boolean,
  ): Promise<Prospect | null>;
  create(input: CreateProspectInput, ownerId: string): Promise<Prospect>;
  update(
    id: string,
    input: UpdateProspectInput,
    ownerId: string,
  ): Promise<Prospect | null>;
  deactivate(id: string, ownerId: string): Promise<boolean>;
}
