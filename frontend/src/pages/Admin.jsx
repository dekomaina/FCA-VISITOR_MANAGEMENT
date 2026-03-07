import { useEffect, useMemo, useState } from "react";
import api from "../lib/api.js";

export default function Admin() {
  const [visitors, setVisitors] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(null);
  const [markingPaid, setMarkingPaid] = useState(null);

  // Fetch all visitors
  const fetchVisitors = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/visitors");
      setVisitors(Array.isArray(data) ? data : []);
    } catch {
      alert("Failed to fetch visitors");
    } finally {
      setLoading(false);
    }
  };

  // Initiate M-Pesa STK Push
  const initiatePayment = async (visitorId, amount) => {
    if (paymentLoading) return;
    setPaymentLoading(visitorId);

    try {
      const visitor = visitors.find((v) => v._id === visitorId);
      if (!visitor || !visitor.phone) throw new Error("Invalid visitor data");

      const phone = visitor.phone.startsWith("+")
        ? visitor.phone.substring(1)
        : visitor.phone.startsWith("0")
        ? "254" + visitor.phone.substring(1)
        : visitor.phone;

      const { data } = await api.post("/api/mpesa/stkpush", { phone, amount });

      if (data && data.CheckoutRequestID) {
        alert("Payment initiated! Please check your phone.");
        await fetchVisitors();
      } else {
        throw new Error("Invalid payment response");
      }
    } catch (err) {
      console.error("Payment Error:", err);
      alert("Failed to initiate payment. Please try again.");
    } finally {
      setPaymentLoading(null);
    }
  };

  // ✅ Manually mark as Paid
  const markAsPaid = async (visitorId, amount) => {
    if (markingPaid) return;
    // Ask the admin to enter/confirm the transaction code
    const defaultTx = "MPESA-" + Math.floor(Math.random() * 1000000);
    const tx = window.prompt("Enter transaction code or leave as default:", defaultTx);
    if (tx === null) return; // user cancelled

    setMarkingPaid(visitorId);
    try {
      const { data } = await api.post(`/api/visitors/${visitorId}/mark-paid`, {
        transactionId: tx || defaultTx,
        amount,
      });
      if (data && data.visitor) {
        alert("Visitor marked as Paid!");
        await fetchVisitors();
      } else {
        alert("Failed to update payment status");
      }
    } catch (err) {
      console.error("Mark Paid Error:", err);
      alert("Error marking visitor as paid");
    } finally {
      setMarkingPaid(null);
    }
  };

  // Mark visitor time out
  const markTimeOut = async (id) => {
    try {
      await api.put(`/api/visitors/${id}`, { timeOut: new Date().toISOString() });
      await fetchVisitors();
    } catch {
      alert("Failed to set time out");
    }
  };

  // Download PDF report
  const downloadPdf = async () => {
    try {
      setLoading(true);
      const res = await api.post(
        "/api/visitors/pdf",
        { from, to },
        {
          responseType: "blob",
          timeout: 30000,
        }
      );

      if (res.data.type !== "application/pdf") {
        throw new Error("Invalid response type");
      }

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `visitors_${from || "all"}_to_${to || "all"}.pdf`;
      document.body.appendChild(a);
      a.click();

      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);
    } catch (err) {
      console.error("PDF Download Error:", err);
      alert("Failed to download PDF. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVisitors();
  }, []);

  // Filter visitors
  const filtered = useMemo(() => {
    return visitors.filter((v) => {
      const matchesText =
        (v.name || "").toLowerCase().includes(query.toLowerCase()) ||
        (v.personToVisit || "").toLowerCase().includes(query.toLowerCase());
      const isOut = !!v.timeOut;
      const matchesStatus =
        status === "all" ? true : status === "in" ? !isOut : isOut;
      const createdAt = v.timeIn
        ? new Date(v.timeIn)
        : v.createdAt
        ? new Date(v.createdAt)
        : null;
      let matchesDate = true;
      if (from && createdAt)
        matchesDate = matchesDate && createdAt >= new Date(from);
      if (to && createdAt)
        matchesDate =
          matchesDate && createdAt <= new Date(to + "T23:59:59");
      return matchesText && matchesStatus && matchesDate;
    });
  }, [visitors, query, status, from, to]);

  return (
    <div className="max-w-6xl mx-auto mt-6">
      <div className="bg-white rounded-2xl shadow-soft p-6">
        <h1 className="text-2xl font-semibold text-slate-800 mb-2">
          Admin Portal
        </h1>
        <p className="text-slate-600 mb-6">
          Manage visitors, mark time-out, update payments, and export PDF reports.
        </p>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or person to visit"
            className="px-3 py-2 rounded-xl border border-slate-200"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200"
          >
            <option value="all">All</option>
            <option value="in">In</option>
            <option value="out">Out</option>
          </select>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200"
          />
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200"
          />
          <button
            onClick={downloadPdf}
            className="px-4 py-2 rounded-xl bg-slate-700 text-white"
          >
            Download PDF
          </button>
          <button
            onClick={fetchVisitors}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white"
          >
            Refresh
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 pr-2">Photo</th>
                <th className="py-2 pr-2">Name</th>
                <th className="py-2 pr-2">ID</th>
                <th className="py-2 pr-2">Car</th>
                <th className="py-2 pr-2">To Visit</th>
                <th className="py-2 pr-2">Phone</th>
                <th className="py-2 pr-2">Time In</th>
                <th className="py-2 pr-2">Time Out</th>
                <th className="py-2 pr-2 min-w-[120px]">Payment</th>
                <th className="py-2 pr-2">Voice Log</th>
                <th className="py-2 pr-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="py-3" colSpan="11">
                    Loading...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td className="py-3" colSpan="11">
                    No records
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v._id} className="border-b align-top">
                    <td className="py-2 pr-2">
                      {v.image ? (
                        <img
                          src={v.image}
                          alt="pic"
                          className="w-16 h-12 object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-slate-400">No image</span>
                      )}
                    </td>
                    <td className="py-2 pr-2 max-w-[100px] truncate">
                      {v.name}
                    </td>
                    <td className="py-2 pr-2 max-w-[80px] truncate">
                      {v.idNumber}
                    </td>
                    <td className="py-2 pr-2 max-w-[80px] truncate">
                      {v.carNumber}
                    </td>
                    <td className="py-2 pr-2 max-w-[100px] truncate">
                      {v.personToVisit}
                    </td>
                    <td className="py-2 pr-2 max-w-[100px] truncate">
                      {v.phone}
                    </td>
                    <td className="py-2 pr-2 whitespace-nowrap">
                      {v.timeIn
                        ? new Date(v.timeIn).toLocaleTimeString()
                        : "-"}
                    </td>
                    <td className="py-2 pr-2 whitespace-nowrap">
                      {v.timeOut ? (
                        new Date(v.timeOut).toLocaleTimeString()
                      ) : (
                        <span className="text-amber-600">IN</span>
                      )}
                    </td>

                    {/* Payment Column */}
                    <td className="py-2 pr-2">
                      <div className="space-y-1 text-sm">
                        <div>
                          {v.paymentStatus === "Paid" ||
                          v.paymentStatus === "Success" ? (
                            <span className="text-emerald-600 font-medium">
                              ✓ Paid
                            </span>
                          ) : v.paymentStatus === "Failed" ? (
                            <span className="text-red-600 font-medium">
                              Failed
                            </span>
                          ) : v.paymentStatus === "Pending" ? (
                            <span className="text-amber-600 font-medium">
                              Pending
                            </span>
                          ) : (
                            <span className="text-slate-500">N/A</span>
                          )}
                        </div>
                        {v.amount > 0 && (
                          <div className="text-slate-600">KES {v.amount}</div>
                        )}
                        {v.transactionId && (
                          <div className="text-slate-500 text-xs truncate max-w-[120px]">
                            Tx: {v.transactionId}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Voice Log */}
                    <td className="py-2 pr-2">
                      {v.voiceConversation && v.voiceConversation.length > 0 ? (
                        <button
                          onClick={() => {
                            const log = v.voiceConversation.map(entry => `Q: ${entry.question}\nA: ${entry.response}`).join('\n\n');
                            alert(`Voice Conversation Log:\n\n${log}`);
                          }}
                          className="px-2 py-1 text-sm rounded-lg bg-purple-600 text-white hover:bg-purple-700"
                        >
                          View Log ({v.voiceConversation.length})
                        </button>
                      ) : (
                        <span className="text-slate-400">No voice data</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-2 pr-2">
                      <div className="space-y-2">
                        {!v.timeOut && (
                          <button
                            onClick={() => markTimeOut(v._id)}
                            className="w-full px-2 py-1 text-sm rounded-lg bg-emerald-600 text-white hover:bg-emerald-700"
                          >
                            Mark Out
                          </button>
                        )}

                        {/* STK Push Payment */}
                        {v.paymentStatus !== "Paid" &&
                          v.paymentStatus !== "Success" && (
                            <button
                              onClick={() => initiatePayment(v._id, 5)}
                              className="w-full px-2 py-1 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700 flex items-center justify-center gap-1"
                              disabled={paymentLoading === v._id}
                            >
                              {paymentLoading === v._id ? (
                                <span>Processing...</span>
                              ) : (
                                <>Pay KES 5</>
                              )}
                            </button>
                          )}

                        {/* ✅ Mark Paid button */}
                        {v.paymentStatus !== "Paid" && (
                          <button
                            onClick={() => markAsPaid(v._id, v.amount || 5)}
                            className="w-full px-2 py-1 text-sm rounded-lg bg-slate-700 text-white hover:bg-slate-800 flex items-center justify-center gap-1"
                            disabled={markingPaid === v._id}
                          >
                            {markingPaid === v._id ? "Updating..." : "Mark Paid"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
