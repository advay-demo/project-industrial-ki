import React, { useState, useEffect } from 'react';
import { Lightbulb, AlertOctagon, TrendingUp, Cpu } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/shared/Card';
import { Badge } from '../components/shared/Badge';
import { Spinner } from '../components/shared/Spinner';
import { api } from '../lib/api';

export default function Lessons() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const data = await api.analysePatterns();
        setAnalysis(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalysis();
  }, []);

  if (loading) return <div className="h-full flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-primary">Lessons Learned & Failure Intelligence</h1>
        <p className="text-sm text-textMuted mt-1">AI-driven pattern recognition across historical incidents and near-misses.</p>
      </div>

      {analysis?.patterns?.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2 bg-surface/50 border border-primary/20 shadow-[0_0_30px_rgba(59,130,246,0.05)]">
              <CardHeader className="border-b border-border bg-primary/5">
                <CardTitle className="text-primary flex items-center"><TrendingUp className="h-5 w-5 mr-2" /> Systemic Patterns Identified</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {analysis.patterns.map((pattern, i) => (
                  <div key={i} className="bg-surfaceLight p-4 rounded-xl border border-border">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-semibold text-textMain">{pattern.title}</h3>
                      <Badge variant={pattern.risk_level === 'high' ? 'danger' : 'warning'} className="uppercase">
                        {pattern.risk_level} RISK
                      </Badge>
                    </div>
                    <p className="text-sm text-textMuted mb-4">{pattern.description}</p>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-surface p-3 rounded-lg border border-border">
                        <span className="text-xs text-textMuted block mb-1">Affected Equipment</span>
                        <div className="flex flex-wrap gap-1">
                          {pattern.affected_equipment.map(eq => (
                            <span key={eq} className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded border border-primary/20">{eq}</span>
                          ))}
                        </div>
                      </div>
                      <div className="bg-surface p-3 rounded-lg border border-border">
                        <span className="text-xs text-textMuted block mb-1">Historical Recurrence</span>
                        <span className="text-lg font-bold text-textMain">{pattern.recurrence_count} events</span>
                      </div>
                    </div>
                    
                    <div className="bg-warning/10 border border-warning/30 p-3 rounded-lg flex items-start">
                      <AlertOctagon className="h-5 w-5 text-warning mr-3 flex-shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-warning uppercase tracking-wider block mb-0.5">Proactive Warning Generated</span>
                        <span className="text-sm text-warning/90">{pattern.warning}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="bg-surface/50">
                <CardHeader className="pb-2">
                  <CardTitle className="text-textMain text-sm">Top Failure Modes</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {analysis.top_failure_modes.map((mode, i) => (
                      <li key={i} className="flex items-center text-sm text-textMain">
                        <span className="h-6 w-6 rounded bg-surfaceLight border border-border flex items-center justify-center text-xs font-medium mr-3">{i + 1}</span>
                        {mode}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-primary/5 border-primary/20">
                <CardHeader className="pb-2">
                  <CardTitle className="text-primary text-sm flex items-center"><Cpu className="h-4 w-4 mr-2" /> Systemic Recommendation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-textMain leading-relaxed">{analysis.systemic_recommendation}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      ) : (
        <Card className="bg-surface/50">
          <CardContent className="p-12 text-center text-textMuted flex flex-col items-center">
            <Lightbulb className="h-12 w-12 mb-4 opacity-20" />
            <p>Not enough incident data to establish systemic patterns.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
