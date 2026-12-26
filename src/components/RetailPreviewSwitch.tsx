import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useI18n } from "../i18n/I18nProvider";
import { api } from "../lib/api";

type PreviewSetting = { enabled: boolean };
const queryKey = ["retail-preview-settings"];

export function RetailPreviewSwitch() {
  const { pick } = useI18n();
  const queryClient = useQueryClient();
  const setting = useQuery({
    queryKey,
    queryFn: () => api.get<PreviewSetting>("/retail-preview"),
    retry: false,
  });
  const update = useMutation({
    mutationFn: (enabled: boolean) => api.put<PreviewSetting>("/retail-preview", { enabled }),
    onSuccess: (value) => queryClient.setQueryData(queryKey, value),
    onError: () => { void queryClient.invalidateQueries({ queryKey }); },
  });
  const enabled = setting.data?.enabled;
  const title = pick({ ar: "معاينة أسعار طلبات القطاعي", en: "Retail price previews" });

  return (
    <section aria-label={title} className="mb-5 flex flex-wrap items-center gap-4 rounded-xl border border-line bg-white p-4">
      <div className="flex-1">
        <h2 className="font-bold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-muted">
          {pick({ ar: "عند الإيقاف تظهر للعميل رسالة أن آخر وقت للطلبات الساعة ٨ مساءً بتوقيت الرياض.", en: "When off, customers are told the order cutoff is 8:00 PM Riyadh time." })}
        </p>
        {(setting.isError || update.isError) && (
          <p role="alert" className="mt-1 text-sm text-red-700">
            {pick({ ar: "تعذّر قراءة الإعداد أو حفظه. حاول مرة أخرى.", en: "Could not load or save this setting. Try again." })}
          </p>
        )}
      </div>
      {enabled === undefined ? (
        <button type="button" disabled={setting.isFetching} onClick={() => void setting.refetch()} className="rounded-lg border border-line px-3 py-2 text-sm">
          {setting.isFetching ? pick({ ar: "جارٍ التحميل…", en: "Loading…" }) : pick({ ar: "إعادة المحاولة", en: "Retry" })}
        </button>
      ) : (
        <button type="button" role="switch" aria-checked={enabled} aria-label={title}
          disabled={update.isPending} onClick={() => update.mutate(!enabled)}
          className={enabled ? "rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white" : "rounded-lg border border-line px-4 py-2 text-sm font-bold text-ink"}>
          {enabled ? pick({ ar: "مفعّلة", en: "On" }) : pick({ ar: "متوقفة", en: "Off" })}
        </button>
      )}
    </section>
  );
}
