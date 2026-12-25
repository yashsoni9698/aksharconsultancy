"use client";
import { AnimatePresence, LazyMotion, domMax, m, useReducedMotion } from "framer-motion";
import { ChevronDown, CircleCheck, GraduationCap, Headset, MessageCircle, Palmtree, Plane, ShieldCheck, Stamp, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Reveal } from "@/components/animations/Reveal";
import { Button } from "@/components/ui/Button";
import { type Field, type ServiceId, type Values, contactFields, services, today, validate, visibleFields, whatsappLink } from "@/lib/quick-enquiry";

const icons: Record<ServiceId, typeof Plane> = { air: Plane, student: GraduationCap, visitor: Stamp, tour: Palmtree };
const ease = [0.22, 0.8, 0.24, 1] as const;
const inputClass =
  "w-full rounded-xl border border-line bg-white px-4 py-3.5 text-base text-ink transition-colors placeholder:text-muted/70 hover:border-brand-400 focus:border-brand-700 focus:outline-none focus:ring-3 focus:ring-brand-200/70 aria-invalid:border-danger";
const emptyByService = () => Object.fromEntries(services.map((s) => [s.id, { ...s.defaults }])) as Record<ServiceId, Values>;

export function QuickEnquiry({ whatsapp }: { whatsapp: string }) {
  const id = useId();
  const still = useReducedMotion();
  const form = useRef<HTMLFormElement>(null);
  const [active, setActive] = useState<ServiceId>("air");
  const [byService, setByService] = useState(emptyByService);
  const [contact, setContact] = useState<Values>({ name: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState({ shown: false, key: 0 });

  const service = services.find((s) => s.id === active)!;
  const values: Values = { ...byService[active], ...contact };
  const isContact = (name: string) => contactFields.some((f) => f.name === name);

  useEffect(() => {
    if (!toast.shown) return;
    const timer = setTimeout(() => setToast((t) => ({ ...t, shown: false })), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  function change(name: string, value: string) {
    if (isContact(name)) setContact((c) => ({ ...c, [name]: value }));
    else setByService((all) => ({ ...all, [active]: { ...all[active], [name]: value } }));
    if (errors[name]) setErrors((all) => Object.fromEntries(Object.entries(all).filter(([k]) => k !== name)));
  }

  function choose(next: ServiceId) {
    setActive(next);
    // Only the contact errors still apply to the new form.
    setErrors((all) => Object.fromEntries(Object.entries(all).filter(([k]) => isContact(k))));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(service, values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    // Opened inside the click itself, otherwise browsers block it as a pop-up.
    window.open(whatsappLink(whatsapp, service, values), "_blank", "noopener");
    setToast((t) => ({ shown: true, key: t.key + 1 }));
    setByService((all) => ({ ...all, [active]: { ...service.defaults } }));
  }

  const fields = visibleFields(service, values).filter((f) => !isContact(f.name));

  return (
    <LazyMotion features={domMax} strict>
      <section id="enquiry" className="section relative overflow-hidden bg-brand-50" aria-labelledby={`${id}-title`}>
        <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 size-[34rem] rounded-full bg-brand-200/45 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-48 -left-32 size-[28rem] rounded-full bg-brand-100 blur-3xl" />

        <div className="wrap relative grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal className="lg:pt-4">
            <p className="font-display text-sm font-medium tracking-[0.14em] text-brand-700 uppercase">Quick enquiry</p>
            <h2 id={`${id}-title`} className="mt-5 text-title">How can we help you today?</h2>
            <p className="mt-6 max-w-[30em] text-lead text-muted">
              Choose a service, add a few details and send them straight to our team on WhatsApp.
            </p>
            <ul className="mt-10 grid gap-5">
              {[
                { icon: Headset, text: "A consultant calls you back to plan the next steps" },
                { icon: MessageCircle, text: "Your details arrive on WhatsApp, ready to send" },
                { icon: ShieldCheck, text: "Nothing is stored on this website" },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-4 text-[0.9375rem] text-ink">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-brand-700 shadow-sm ring-1 ring-line">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-3xl bg-white p-5 shadow-[0_30px_80px_-40px_rgb(4_41_46/0.35)] ring-1 ring-line sm:p-8 lg:p-10">
              <div role="tablist" aria-label="Choose a service" className="grid grid-cols-2 gap-2 rounded-2xl bg-brand-50 p-1.5 sm:grid-cols-4">
                {services.map((s, i) => {
                  const Icon = icons[s.id];
                  const selected = s.id === active;
                  return (
                    <button
                      key={s.id}
                      id={`${id}-tab-${s.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`${id}-panel`}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => choose(s.id)}
                      onKeyDown={(e) => {
                        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                        const next = services[(i + (e.key === "ArrowRight" ? 1 : services.length - 1)) % services.length];
                        choose(next.id);
                        document.getElementById(`${id}-tab-${next.id}`)?.focus();
                      }}
                      className={`relative flex min-h-14 items-center justify-center gap-2 rounded-xl px-3 text-[0.9375rem] font-medium transition-colors duration-300 ${selected ? "text-white" : "text-brand-800 hover:bg-white/70"}`}
                    >
                      {selected && (
                        <m.span
                          layoutId={`${id}-tab-pill`}
                          className="absolute inset-0 rounded-xl bg-brand-700 shadow-md"
                          transition={still ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                        />
                      )}
                      <Icon className="relative size-4.5 shrink-0" aria-hidden />
                      <span className="relative whitespace-nowrap">{s.title}</span>
                    </button>
                  );
                })}
              </div>

              <form ref={form} noValidate onSubmit={submit} className="mt-7">
                <AnimatePresence mode="wait" initial={false}>
                  <m.div
                    key={active}
                    id={`${id}-panel`}
                    role="tabpanel"
                    aria-labelledby={`${id}-tab-${active}`}
                    initial={still ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={still ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease }}
                  >
                    <p className="text-muted">{service.text}</p>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2">
                      <AnimatePresence initial={false} mode="popLayout">
                        {fields.map((f) => (
                          <m.div
                            key={f.name}
                            layout={still ? false : "position"}
                            initial={still ? false : { opacity: 0, scale: 0.97, y: -6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={still ? undefined : { opacity: 0, scale: 0.97 }}
                            transition={{ duration: 0.3, ease }}
                            className={f.wide ? "sm:col-span-2" : ""}
                          >
                            <Control field={f} id={`${id}-${f.name}`} value={values[f.name] ?? ""} error={errors[f.name]} values={values} onChange={change} pillId={`${id}-${active}-${f.name}`} still={!!still} />
                          </m.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  </m.div>
                </AnimatePresence>

                <m.div layout={still ? false : "position"} className="mt-5 grid gap-5 border-t border-line pt-6 sm:grid-cols-2">
                  {contactFields.map((f) => (
                    <div key={f.name} className={f.wide ? "sm:col-span-2" : ""}>
                    <Control field={f} id={`${id}-${f.name}`} value={values[f.name] ?? ""} error={errors[f.name]} values={values} onChange={change} pillId="" still={!!still} />
                    </div>
                  ))}
                  <Button type="submit" className="group w-full sm:col-span-2">
                    <MessageCircle className="size-5 transition-transform duration-300 group-hover:-rotate-12" aria-hidden />
                    Enquire Now on WhatsApp
                  </Button>
                </m.div>
              </form>
            </div>
          </Reveal>
        </div>

        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4" role="status" aria-live="polite">
          <AnimatePresence>
            {toast.shown && (
              <m.div
                key={toast.key}
                initial={still ? false : { opacity: 0, y: 40, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={still ? undefined : { opacity: 0, y: 24, scale: 0.97 }}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
                className="on-dark pointer-events-auto relative flex w-full max-w-md items-start gap-4 overflow-hidden rounded-2xl bg-brand-900 py-4.5 pr-3 pl-5 text-white shadow-2xl"
              >
                <CircleCheck className="mt-0.5 size-6 shrink-0 text-brand-200" aria-hidden />
                <div className="flex-1">
                  <p className="font-display font-medium">Our team will call you shortly.</p>
                  <p className="mt-1 text-[0.9375rem] text-white/80">Thanks for choosing Akshar Consultancy.</p>
                </div>
                <button type="button" onClick={() => setToast((t) => ({ ...t, shown: false }))} aria-label="Close message" className="-mt-1 grid size-10 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/15">
                  <X className="size-4.5" />
                </button>
                {!still && <span className="absolute inset-x-0 bottom-0 h-1 origin-left bg-brand-400" style={{ animation: "chapter 6s linear reverse forwards" }} />}
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </LazyMotion>
  );
}

type ControlProps = {
  field: Field;
  id: string;
  value: string;
  error?: string;
  values: Values;
  onChange: (name: string, value: string) => void;
  pillId: string;
  still: boolean;
};

function Control({ field: f, id, value, error, values, onChange, pillId, still }: ControlProps) {
  const describedBy = [error && `${id}-error`, f.kind !== "choice" && f.hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    name: f.name,
    value,
    "aria-invalid": !!error,
    "aria-describedby": describedBy,
    "aria-required": f.required || undefined,
    className: inputClass,
  };
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => onChange(f.name, e.target.value);
  const label = (
    <>
      {f.label}
      {!f.required && f.kind !== "choice" && f.kind !== "select" && <span className="font-normal text-muted"> (optional)</span>}
    </>
  );

  if (f.kind === "choice") {
    return (
      <fieldset>
        <legend className="mb-2 block text-[0.9375rem] font-medium">{f.label}</legend>
        <div role="radiogroup" aria-label={f.label} className="inline-flex rounded-full bg-brand-50 p-1 ring-1 ring-line">
          {f.options.map((option) => {
            const on = value === option;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={on}
                name={f.name}
                onClick={() => onChange(f.name, option)}
                className={`relative min-h-11 rounded-full px-5 text-[0.9375rem] font-medium transition-colors duration-300 ${on ? "text-white" : "text-brand-800 hover:text-brand-600"}`}
              >
                {on && <m.span layoutId={pillId} className="absolute inset-0 rounded-full bg-brand-700" transition={still ? { duration: 0 } : { type: "spring", stiffness: 450, damping: 34 }} />}
                <span className="relative">{option}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[0.9375rem] font-medium">{label}</label>
      {f.kind === "text" && <input {...common} onChange={set} type={f.inputMode === "tel" ? "tel" : "text"} placeholder={f.placeholder} autoComplete={f.autoComplete} inputMode={f.inputMode} />}
      {f.kind === "textarea" && <textarea {...common} onChange={set} rows={3} placeholder={f.placeholder} />}
      {f.kind === "select" && (
        <div className="relative">
          <select {...common} onChange={set} className={`${inputClass} appearance-none pr-11 ${value ? "" : "text-muted"}`}>
            {!f.options.includes(value) && <option value="">Select…</option>}
            {f.options.map((o) => <option key={o}>{o}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4.5 -translate-y-1/2 text-brand-700" aria-hidden />
        </div>
      )}
      {f.kind === "date" && <input {...common} onChange={set} type="date" min={(f.after && values[f.after]) || today()} suppressHydrationWarning />}
      {f.hint && !error && <p id={`${id}-hint`} className="mt-2 text-sm text-muted">{f.hint}</p>}
      {error && <p id={`${id}-error`} className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}
