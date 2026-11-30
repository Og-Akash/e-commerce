/**
 * Cashfree's own script, which takes the shopper to its payment page. Card and
 * bank details are typed there and never reach this site.
 */
const SCRIPT = "https://sdk.cashfree.com/js/v3/cashfree.js";

type Cashfree = (options: { mode: "sandbox" | "production" }) => {
  checkout: (options: {
    paymentSessionId: string;
    redirectTarget: "_self";
  }) => Promise<{ error?: { message?: string } } | undefined>;
};

declare global {
  interface Window {
    Cashfree?: Cashfree;
  }
}

let loading: Promise<Cashfree> | undefined;

function load() {
  loading ??= new Promise<Cashfree>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    const fail = () => {
      // lets the next try load it again
      loading = undefined;
      script.remove();
      reject(new Error("Cashfree’s script didn’t load."));
    };
    script.onload = () =>
      window.Cashfree ? resolve(window.Cashfree) : fail();
    script.onerror = fail;
    document.head.append(script);
  });
  return loading;
}

/** Leaves the page for Cashfree. It only returns if that couldn't happen. */
export async function openCashfree(
  session: string,
  mode: "sandbox" | "production",
) {
  const cashfree = await load();
  const result = await cashfree({ mode }).checkout({
    paymentSessionId: session,
    redirectTarget: "_self",
  });
  if (result?.error) {
    throw new Error(result.error.message ?? "Cashfree couldn’t open payment.");
  }
}
