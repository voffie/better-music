import { Context, Effect, Layer, Schema } from "effect";

import type { AuthService } from "../auth/index.ts";
import type { ApiError } from "../errors/index.ts";
import { makeRequest } from "../transporter.ts";

export class MarketService extends Context.Tag("MarketService")<
  MarketService,
  {
    readonly getAll: () => Effect.Effect<ReadonlyArray<string>, ApiError, AuthService>;
  }
>() {}

export const MarketServiceLive = Layer.effect(
  MarketService,
  Effect.succeed(
    MarketService.of({
      getAll: () => {
        return makeRequest({
          route: "markets",
          schema: Schema.Array(Schema.String)
        });
      }
    })
  )
);
