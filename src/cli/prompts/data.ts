import * as p from "@clack/prompts";
import {
  DataFetchingOption,
  HttpClientOption,
} from "../../types";
import type { LocaleConfig } from "../../locales/types";
import type { UserConfig } from "../../config/validator";
import { mergeHttpClientOptions } from "../../config/merger";

export interface DataAnswers {
  dataFetching: DataFetchingOption;
  httpClient: HttpClientOption | string;
}

export async function promptData(
  t: LocaleConfig,
  userConfig: UserConfig
): Promise<DataAnswers> {
  const builtinHttpOptions = [
    {
      value: HttpClientOption.Fetch,
      label: t.httpClient.fetch.label,
      hint: t.httpClient.fetch.hint,
    },
    {
      value: HttpClientOption.Axios,
      label: t.httpClient.axios.label,
      hint: t.httpClient.axios.hint,
    },
    {
      value: HttpClientOption.None,
      label: t.httpClient.none?.label || "None",
      hint: t.httpClient.none?.hint,
    }
  ];

  const result = await p.group({
    dataFetching: () =>
      p.select({
        message: t.dataFetching.message,
        options: [
          {
            value: DataFetchingOption.TanstackQuery,
            label: t.dataFetching.tanstackQuery.label,
            hint: t.dataFetching.tanstackQuery.hint,
          },
          {
            value: DataFetchingOption.SWR,
            label: t.dataFetching.swr.label,
            hint: t.dataFetching.swr.hint,
          },
          {
            value: DataFetchingOption.None,
            label: t.dataFetching.none.label,
            hint: t.dataFetching.none.hint,
          },
        ],
        initialValue: DataFetchingOption.TanstackQuery,
      }),
    httpClient: ({ results }) => {
      const httpClientOptions = mergeHttpClientOptions(builtinHttpOptions, userConfig);
      return results.dataFetching !== DataFetchingOption.None
        ? p.select({
            message: t.httpClient.message,
            options: httpClientOptions,
            initialValue: HttpClientOption.Fetch,
          })
        : Promise.resolve(HttpClientOption.Fetch);
    },
  });

  return {
    dataFetching: result.dataFetching,
    httpClient: result.httpClient as HttpClientOption | string,
  };
}
