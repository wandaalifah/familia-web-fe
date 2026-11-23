import { IGlobalPaginationDto } from "./pagination";

export interface IGlobalResponseDto<T = any, S = undefined> {
  status: boolean;
  message: string;
  data: T;
  new_user?: number;
  pagination?: IGlobalPaginationDto;
  summary?: S;
}
