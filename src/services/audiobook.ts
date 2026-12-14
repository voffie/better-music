import { Context, Effect, Layer, Schema } from "effect";

import type { AuthService } from "../auth/index.ts";
import type { ApiError } from "../errors/index.ts";
import { guardId, guardIds, guardLimit, guardMarket, guardOffset } from "../guards/index.ts";
import { makeRequest } from "../transporter.ts";
import type { MarketOnlyOptions, PaginatedMarketOptions, PaginationOptions } from "../types/options.ts";
import type {
  CheckSavedAudiobookRequest,
  GetAudiobookChapterRequest,
  GetAudiobookChapterResponse,
  GetAudiobookRequest,
  GetAudiobookResponse,
  GetSavedAudiobookResponse,
  GetSeveralAudiobookRequest,
  GetSeveralAudiobookResponse,
  RemoveAudiobookRequest,
  SaveAudiobookRequest
} from "../types/services/audiobook.ts";
import {
  GetAudiobookChapterResponseSchema,
  GetAudiobookResponseSchema,
  GetSavedAudiobookResponseSchema,
  GetSeveralAudiobookResponseSchema
} from "../types/services/audiobook.ts";

export class AudiobookService extends Context.Tag("AudiobookService")<
  AudiobookService,
  {
    readonly get: (
      request: GetAudiobookRequest,
      options?: MarketOnlyOptions
    ) => Effect.Effect<GetAudiobookResponse, ApiError, AuthService>;
    readonly getMany: (
      request: GetSeveralAudiobookRequest,
      options?: MarketOnlyOptions
    ) => Effect.Effect<GetSeveralAudiobookResponse, ApiError, AuthService>;
    readonly getChapters: (
      request: GetAudiobookChapterRequest,
      options?: PaginatedMarketOptions
    ) => Effect.Effect<GetAudiobookChapterResponse, ApiError, AuthService>;
    readonly getSaved: (options?: PaginationOptions) => Effect.Effect<GetSavedAudiobookResponse, ApiError, AuthService>;
    readonly save: (request: SaveAudiobookRequest) => Effect.Effect<void, ApiError, AuthService>;
    readonly remove: (request: RemoveAudiobookRequest) => Effect.Effect<void, ApiError, AuthService>;
    readonly checkSaved: (
      request: CheckSavedAudiobookRequest
    ) => Effect.Effect<ReadonlyArray<boolean>, ApiError, AuthService>;
  }
>() {}

export const AudiobookServiceLive = Layer.effect(
  AudiobookService,
  Effect.succeed(
    AudiobookService.of({
      get: (request: GetAudiobookRequest, options?: MarketOnlyOptions) => {
        const { id } = request;

        guardId(id, "[AudiobookService/Get] Audiobook id");

        if (options?.market != null) {
          guardMarket(options.market, "[AudiobookService/Get]");
        }

        return makeRequest({
          route: `audiobooks/${id.trim()}`,
          schema: GetAudiobookResponseSchema,
          options
        });
      },
      getMany: (request: GetSeveralAudiobookRequest, options?: MarketOnlyOptions) => {
        const { ids } = request;

        guardIds(ids, "[AudiobookService/GetMany] Audiobook ids", 50);

        if (options?.market != null) {
          guardMarket(options.market, "[AudiobookService/GetMany]");
        }

        const encodedIds = ids.map((id) => id.trim()).join(encodeURIComponent(","));

        return makeRequest({
          route: `audiobooks?ids=${encodedIds}`,
          schema: GetSeveralAudiobookResponseSchema,
          options
        });
      },
      getChapters: (request: GetAudiobookChapterRequest, options?: PaginatedMarketOptions) => {
        const { id } = request;

        guardId(id, "[AudiobookService/GetChapters] Audiobook id");

        if (options?.market != null) {
          guardMarket(options.market, "[AudiobookService/GetChapters]");
        }

        if (options?.limit != null) {
          guardLimit(options.limit, 50, "[AudiobookService/GetChapters]");
        }

        if (options?.offset != null) {
          guardOffset(options.offset, "[AudiobookService/GetChapters]");
        }

        return makeRequest({
          route: `audiobooks/${id.trim()}/chapters`,
          schema: GetAudiobookChapterResponseSchema,
          options
        });
      },
      getSaved: (options?: PaginationOptions) => {
        if (options?.limit != null) {
          guardLimit(options.limit, 50, "[AudiobookService/GetSaved]");
        }

        if (options?.offset != null) {
          guardOffset(options.offset, "[AudiobookService/GetSaved]");
        }

        return makeRequest({
          route: "me/audiobooks",
          schema: GetSavedAudiobookResponseSchema,
          options
        });
      },
      save: (request: SaveAudiobookRequest) => {
        const { ids } = request;

        guardIds(ids, "[AudiobookService/Save] Audiobook ids", 50);

        const encodedIds = ids.map((id) => id.trim()).join(encodeURIComponent(","));

        return makeRequest({
          method: "PUT",
          route: `me/audiobooks?ids=${encodedIds}`,
          schema: Schema.Void
        });
      },
      remove: (request: RemoveAudiobookRequest) => {
        const { ids } = request;

        guardIds(ids, "[AudiobookService/Remove] Audiobook ids", 50);

        const encodedIds = ids.map((id) => id.trim()).join(encodeURIComponent(","));

        return makeRequest({
          method: "DELETE",
          route: `me/audiobooks?ids=${encodedIds}`,
          schema: Schema.Void
        });
      },
      checkSaved: (request: CheckSavedAudiobookRequest) => {
        const { ids } = request;

        guardIds(ids, "[AudiobookService/CheckSaved] Audiobook ids", 50);

        const encodedIds = ids.map((id) => id.trim()).join(encodeURIComponent(","));

        return makeRequest({
          route: `me/audiobooks/contains?ids=${encodedIds}`,
          schema: Schema.Array(Schema.Boolean)
        });
      }
    })
  )
);
