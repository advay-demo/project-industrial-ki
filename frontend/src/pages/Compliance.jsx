import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle, FileSearch, ShieldAlert } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/shared/Card';
import { Badge } from '../components/shared/Badge';
import { Spinner } from '../components/shared/Spinner';
import { api } from '../lib/api';

export default function Compliance() {
  const [overview, setOverview] = useState(null);
  const [gaps, setGaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [remediating, setRemediating] = useState(null);
  const [remediationPlan, setRemediationPlan] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [oData, gData] = await Promise.all([
          api.getComplianceOverview(),
          api.getComplianceGaps()
        ]);
        setOverview(oData);
        setGaps(gData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleRemediate = async (gap) => {
    setRemediating(gap.id);
    setRemediationPlan(null);
    try {
      const plan = await api.remediateGap(gap.id);
      setRemediationPlan({ gap, plan });
    } catch (err) {
      console.error(err);
    } finally {
      setRemediating(null);
    }
  };

  if (loading) return <div className="h-full flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-primary">Quality & Compliance</h1>
        <p className="text-sm text-textMuted mt-1">Cross-reference regulatory requirements against current records.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-6">
          <Card className="bg-surface/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-textMain">Compliance Posture</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {overview?.by_regulation.map((reg, i) => (
                  <div key={i}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-textMain">{reg.regulation}</span>
                      <span className={reg.score < 80 ? "text-danger" : "text-success"}>{reg.score}%</span>
                    </div>
                    <div className="w-full bg-surfaceLight rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${reg.score < 80 ? 'bg-danger' : 'bg-success'}`}
                        style={{ width: `${reg.score}%` }}
                      ></div>
                    </div>
                    <div className="flex justify-between text-xs text-textMuted mt-1">
                      <span>{reg.gaps} gaps</span>
                      <span>{reg.total} total rules</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {remediationPlan && (
            <Card className="bg-primary/5 border border-primary/20 animate-in slide-in-from-bottom-4 duration-500 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
              <CardHeader className="pb-2 border-b border-primary/10">
                <CardTitle className="text-primary flex items-center text-sm">
                  <ShieldCheck className="h-4 w-4 mr-2" /> AI Remediation Plan
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div>
                  <p className="text-xs text-textMuted">Gap</p>
                  <p className="text-sm text-textMain font-medium">{remediationPlan.gap.clause}: {remediationPlan.gap.requirement}</p>
                </div>
                <div>
                  <p className="text-xs text-textMuted mb-1">Action Steps</p>
                  <ul className="space-y-2">
                    {remediationPlan.plan.remediation_steps.map((step, i) => (
                      <li key={i} className="text-xs text-textMain flex items-start">
                        <CheckCircle2 className="h-3 w-3 text-primary mr-1.5 mt-0.5 flex-shrink-0" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-surfaceLight rounded p-2 text-xs">
                  <span className="text-textMuted">Est. Time:</span> <span className="text-textMain font-medium">{remediationPlan.plan.estimated_days} days</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="md:col-span-2 bg-surface/50">
          <CardHeader className="border-b border-border">
            <CardTitle className="text-textMain flex items-center"><ShieldAlert className="mr-2 h-5 w-5 text-danger" /> Identified Gaps</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {gaps.map(gap => (
                <div key={gap.id} className="p-4 hover:bg-surfaceLight/30 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <Badge variant="danger" className="mb-2">{gap.regulation}</Badge>
                      <h4 className="text-sm font-semibold text-textMain">{gap.clause} - {gap.requirement}</h4>
                    </div>
                    {remediating === gap.id ? (
                      <Spinner size="sm" />
                    ) : (
                      <button 
                        onClick={() => handleRemediate(gap)}
                        className="text-xs bg-primary/20 hover:bg-primary/30 text-primary px-3 py-1.5 rounded transition-colors"
                      >
                        Generate Plan
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-textMuted bg-surfaceLight/50 p-2 rounded border border-border/50">{gap.gap_description}</p>
                </div>
              ))}
              {gaps.length === 0 && (
                <div className="p-8 text-center text-textMuted">No compliance gaps found.</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
