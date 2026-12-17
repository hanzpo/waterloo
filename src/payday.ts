import { jobs, payReady } from "./coop.ts";
import { funds } from "./my-account.ts";
import { dollars } from "./page.ts";
import { notify } from "./toast.ts";
import { tone } from "./tones.ts";

let asking = false,
  quiet = 0;

// Collects the pay of a work term when it is ready.
export async function collectPay() {
  const term = funds.held?.term;
  if (asking || !term || funds.trouble || Date.now() < quiet) return;
  const ready = payReady(term, Date.now()),
    job = jobs.get(term.job);
  if (ready < 1 || !job) return;
  asking = true;
  const error = await funds.payday();
  asking = false;
  if (error) return void (quiet = Date.now() + 30000);
  tone(988, 0.2, 0.03);
  notify(
    job.org +
      " paid you " +
      dollars(ready * job.pay) +
      (funds.held?.term ? "" : ". Your work term is over."),
    4000,
  );
}
