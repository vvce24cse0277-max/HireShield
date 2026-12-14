import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FileDown,
  Flag,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Globe,
  Mail,
  Building2,
  CopyCheck,
  Info,
  ArrowLeft,
} from 'lucide-react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import { DashboardLayout } from '../../components/DashboardLayout';
import { RiskGauge } from '../../components/RiskGauge';
import { RiskBadge } from '../../components/RiskBadge';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const AnalysisResultPage = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/analysis/${id}`)
      .then((res) => setAnalysis(res.data.analysis))
      .catch(() => showToast('Failed to load analysis report.', 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      const response = await api.get(`/analysis/${id}/pdf`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `HireShield_Report_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast('PDF report downloaded!', 'success');
    } catch {
      showToast('Failed to download PDF report.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Risk Assessment Report">
        <LoadingSpinner label="Loading explainable risk report..." />
      </DashboardLayout>
    );
  }

  if (!analysis) {
    return (
      <DashboardLayout title="Report Not Found">
        <p className="text-slate-400">Unable to locate this analysis report.</p>
      </DashboardLayout>
    );
  }

  const jobIdStr = analysis.jobId?._id || analysis.jobId;

  return (
    <DashboardLayout
      title={analysis.snapshot?.title || 'Analysis Result'}
      subtitle={`${analysis.snapshot?.companyName || 'Unknown Company'} • Evaluated ${new Date(
        analysis.createdAt
      ).toLocaleString()}`}
      actions={
        <>
          <button
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-navy-950 font-semibold text-sm transition disabled:opacity-60"
          >
            <FileDown className="w-4 h-4" />
            {downloading ? 'Generating PDF...' : 'Download PDF Report'}
          </button>
          {jobIdStr && (
            <Link
              to={`/reports/new/${jobIdStr}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 text-sm font-medium transition"
            >
              <Flag className="w-4 h-4" /> Report Opportunity
            </Link>
          )}
        </>
      }
    >
      <div className="space-y-6">
        <Link
          to="/history"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-teal-300"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Analysis History
        </Link>

        {/* Top Score Hero Card */}
        <div className="rounded-2xl border border-navy-700 bg-gradient-to-br from-navy-900 via-navy-900 to-navy-800/80 p-6 sm:p-8 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 flex flex-col items-center border-b md:border-b-0 md:border-r border-navy-800 pb-6 md:pb-0 md:pr-6">
            <RiskGauge score={analysis.riskScore} riskLevel={analysis.riskLevel} />
            <div className="mt-4">
              <RiskBadge level={analysis.riskLevel} score={analysis.riskScore} size="lg" />
            </div>
          </div>

          <div className="md:col-span-7 space-y-4">
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-xl bg-navy-950/70 border border-navy-800">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-teal-400" /> Company Registry
                </p>
                <p className="font-semibold text-white mt-1">
                  {analysis.companyVerification?.status || 'Unverified'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {analysis.companyVerification?.note}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-navy-950/70 border border-navy-800">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <CopyCheck className="w-3.5 h-3.5 text-cyan-400" /> Duplicate Detection
                </p>
                <p className="font-semibold text-white mt-1">
                  {analysis.duplicateMatch?.isDuplicate ? 'Match Found' : 'No Duplicate Found'}
                </p>
                <p className="text-xs text-slate-400 mt-1">{analysis.duplicateMatch?.note}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-navy-950/70 border border-navy-800">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-teal-400" /> Email Inspection
                </p>
                <p className="font-mono text-xs text-slate-200 mt-1 truncate">
                  {analysis.snapshot?.recruiterEmail || 'Not provided'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {analysis.emailAnalysis?.flags?.join('; ') || 'Valid format'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-navy-950/70 border border-navy-800">
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" /> URL Inspection
                </p>
                <p className="font-mono text-xs text-slate-200 mt-1 truncate">
                  {analysis.urlAnalysis?.hostname || analysis.snapshot?.applicationUrl || 'Not provided'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {analysis.urlAnalysis?.flags?.join('; ') || 'No structural anomalies'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Warning & Positive Indicators */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-rose-500/30 bg-navy-900/70 p-6">
            <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              Detected Warning Indicators ({analysis.indicators?.length || 0})
            </h2>
            {!analysis.indicators?.length ? (
              <p className="text-sm text-slate-400">
                No automated red-flag indicators were triggered.
              </p>
            ) : (
              <div className="space-y-3">
                {analysis.indicators.map((ind) => (
                  <div
                    key={ind.code}
                    className="p-4 rounded-xl border border-rose-500/25 bg-rose-500/5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-rose-200">{ind.title}</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 shrink-0">
                        +{ind.weightApplied} pts
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                      {ind.explanation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-navy-900/70 p-6">
            <h2 className="text-base font-bold text-white flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Positive Trust Indicators ({analysis.positiveIndicators?.length || 0})
            </h2>
            {!analysis.positiveIndicators?.length ? (
              <p className="text-sm text-slate-400">
                No verified company trust signals matched this submission.
              </p>
            ) : (
              <div className="space-y-3">
                {analysis.positiveIndicators.map((pos) => (
                  <div
                    key={pos.code}
                    className="p-4 rounded-xl border border-emerald-500/25 bg-emerald-500/5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-emerald-200">{pos.title}</span>
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0">
                        {pos.weightApplied} pts
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                      {pos.explanation}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recommendations */}
        <div className="rounded-2xl border border-navy-700 bg-navy-900/70 p-6">
          <h2 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            Recommended Precautions
          </h2>
          <ul className="space-y-2 text-sm text-slate-300">
            {(analysis.recommendations || []).map((rec, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="text-teal-400 font-bold">•</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Disclaimer & Heuristic Limitations */}
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-100/90 space-y-1 leading-relaxed">
            <p className="font-semibold">Explainable Assessment Disclaimer</p>
            <p>{analysis.disclaimer}</p>
            <p className="text-slate-400">
              Technical Scope: {analysis.urlAnalysis?.limitationNote}
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
