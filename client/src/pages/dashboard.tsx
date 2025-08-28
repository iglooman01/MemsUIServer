import { useState, useEffect } from "react";

export default function Dashboard() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [emailVerified, setEmailVerified] = useState(false);
  const [countdown, setCountdown] = useState("12d 04h 32m 11s");

  // Countdown timer
  useEffect(() => {
    let d = 12, h = 4, m = 32, s = 11;
    const timer = setInterval(() => {
      s--;
      if (s < 0) { s = 59; m--; }
      if (m < 0) { m = 59; h--; }
      if (h < 0) { h = 23; d--; }
      setCountdown(`${String(d).padStart(2, '0')}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleSubmitOtp = () => {
    setEmailVerified(true);
  };

  const handleClaim = () => {
    if (emailVerified) {
      alert("Airdrop claimed successfully!");
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-6 text-white">
      {/* TIMER */}
      <section className="flex justify-center mb-6">
        <div className="rounded-full border border-white/15 px-4 py-2 bg-slate-900/50">
          <span className="mr-2">⏱</span>
          <span className="text-white/80">Time Left:</span>
          <span className="ml-2 font-semibold">{countdown}</span>
        </div>
      </section>

      {/* EMAIL VERIFICATION */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 mb-6">
        <h3 className="mb-4 text-2xl font-semibold">Complete Your Email Verification</h3>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-3 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-3 text-white placeholder-white/50 focus:outline-none focus:border-cyan-400/50"
          placeholder="Email"
        />
        <div className="grid grid-cols-[1fr_auto] gap-3">
          <input
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="rounded-xl border border-white/10 bg-black/30 px-3 py-3 text-white placeholder-white/50 focus:outline-none focus:border-cyan-400/50"
            placeholder="OTP"
          />
          <button
            onClick={handleSubmitOtp}
            className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 font-semibold text-black hover:opacity-90 transition-opacity"
          >
            Submit
          </button>
        </div>
        {emailVerified && (
          <p className="mt-4 text-emerald-300">Your email is verified successfully.</p>
        )}
      </section>

      {/* TASKS */}
      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 mb-6">
        <h3 className="mb-4 text-2xl font-semibold">Complete Your Tasks</h3>

        <div className="mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
          <span>Join our Telegram</span>
          <span className="rounded-full border border-emerald-500/30 px-4 py-2 text-emerald-300">Completed</span>
        </div>
        <div className="mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
          <span>Join our Telegram Channel</span>
          <span className="rounded-full border border-emerald-500/30 px-4 py-2 text-emerald-300">Completed</span>
        </div>
        <div className="mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
          <span>Follow on Twitter</span>
          <span className="rounded-full border border-emerald-500/30 px-4 py-2 text-emerald-300">Completed</span>
        </div>
        <div className="mb-4 flex items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3">
          <span>Subscribe our YouTube Channel</span>
          <span className="rounded-full border border-emerald-500/30 px-4 py-2 text-emerald-300">Completed</span>
        </div>

        <button
          onClick={handleClaim}
          disabled={!emailVerified}
          className="w-full rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-6 py-3 text-center font-semibold text-black disabled:opacity-50 hover:opacity-90 transition-opacity"
        >
          Claim Now
        </button>
      </section>

      {/* BOTTOM ROW */}
      <section className="grid gap-6 md:grid-cols-2">
        {/* My Wallet */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <h4 className="mb-3 text-2xl font-semibold">My Wallet</h4>
          <div className="mb-3 text-white/80">0x1234…abcd</div>
          <div className="mb-4 flex gap-2 text-2xl">🙂 🐶 🐸 🦊</div>
          <button className="rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-3 font-semibold text-black hover:opacity-90 transition-opacity">
            Deposit Tokens
          </button>
        </div>

        {/* Total Users + Token Details */}
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <h4 className="mb-3 text-2xl font-semibold">Total Users</h4>
          <div className="text-white/70">Meme Airdrop</div>
          <div className="mb-5 text-5xl font-extrabold">1,985</div>

          <div className="mt-4 grid gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-white/60">Ticker:</span>
              <span className="font-semibold">MEMES</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">Chain:</span>
              <span>BNB Smart Chain (BEP20)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Heading mirroring screenshot */}
      <div className="mx-auto mt-8 max-w-5xl text-xl font-semibold text-white/80">
        My Wallet &nbsp;•&nbsp; Token Details
      </div>
    </main>
  );
}