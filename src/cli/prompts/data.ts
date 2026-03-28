import * as p from "@clack/prompts";
import {
  DataFetchingOption,
  HttpClientOption,
} from "../../types";
import type { LocaleConfig } from "../../locales/types";
import type { UserConfig } from "../../config/validator";
import { mergeHttpClientOptions } from "../../config/merger";
import { CUSTOM_TEMPLATE_SENTINEL } from "../../constants";
import { promptAddCustomTemplate } from "./addCustomTemplate";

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
      value: CUSTOM_TEMPLATE_SENTINEL,
      label: t.httpClient.custom.label,
      hint: t.httpClient.custom.hint
    },
    {
      value: HttpClientOption.None,
      label: t.httpClient.none?.label || "None",
      hint: t.httpClient.none?.hint,
    }
  ];

  const data = await p.group({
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

  if (data.httpClient === CUSTOM_TEMPLATE_SENTINEL) {
    const result = await promptAddCustomTemplate(t, "httpClient")
    if (!result.shouldContinue) {
      p.cancel(t.messages.cancel)
      process.exit(0)
    }
    const {loadConfig} = await import("../../config/loader")
    const updatedConfig = await loadConfig()
    return promptData(t, updatedConfig)
  }

  return {
    dataFetching: data.dataFetching,
    httpClient: data.httpClient as HttpClientOption | string,
  };
}
