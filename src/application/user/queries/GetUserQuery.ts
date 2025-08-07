import { IQuery } from "../../shared/interfaces/IQuery";

export class GetUserQuery implements IQuery {
  constructor(public readonly id: string) {}
}
