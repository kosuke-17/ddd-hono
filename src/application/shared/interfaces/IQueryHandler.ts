import { IQuery } from "./IQuery";

export interface IQueryHandler<T extends IQuery, R> {
  execute(query: T): Promise<R>;
}
