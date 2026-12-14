import { Effect, Context, Layer } from "effect";

import type { AuthService } from "../auth/index.ts";
import type { ApiError } from "../errors/index.ts";
import { guardId, guardIds, guardMarket } from "../guards/index.ts";
import { makeRequest } from "../transporter.ts";
import type { MarketOnlyOptions } from "../types/options.ts";
import type {
  GetChapterRequest,
  GetChapterResponse,
  GetSeveralChapterRequest,
  GetSeveralChapterResponse
} from "../types/services/chapter.ts";
import { GetChapterResponseSchema, GetSeveralChapterResponseSchema } from "../types/services/chapter.ts";

export class ChapterService extends Context.Tag("ChapterService")<
  ChapterService,
  {
    readonly get: (
      request: GetChapterRequest,
      options?: MarketOnlyOptions
    ) => Effect.Effect<GetChapterResponse, ApiError, AuthService>;
    readonly getMany: (
      request: GetSeveralChapterRequest,
      options?: MarketOnlyOptions
    ) => Effect.Effect<GetSeveralChapterResponse, ApiError, AuthService>;
  }
>() {}

export const ChapterServiceLive = Layer.effect(
  ChapterService,
  Effect.succeed(
    ChapterService.of({
      get: (request: GetChapterRequest, options?: MarketOnlyOptions) => {
        const { id } = request;

        guardId(id, "[ChapterService/Get] Chapter id");

        if (options?.market != null) {
          guardMarket(options.market, "[ChapterService/Get]");
        }

        return makeRequest({
          route: `chapters/${id.trim()}`,
          schema: GetChapterResponseSchema,
          options
        });
      },
      getMany: (request: GetSeveralChapterRequest, options?: MarketOnlyOptions) => {
        const { ids } = request;

        guardIds(ids, "[ChapterService/GetMany] Chapter ids", 50);

        if (options?.market != null) {
          guardMarket(options.market, "[ChapterService/GetMany]");
        }

        const encodedIds = ids.map((id) => id.trim()).join(encodeURIComponent(","));

        return makeRequest({
          route: `chapters?ids=${encodedIds}`,
          schema: GetSeveralChapterResponseSchema,
          options
        });
      }
    })
  )
);
