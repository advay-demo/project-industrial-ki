import React, { useState, useEffect } from 'react';
import { Wrench, AlertTriangle, CheckCircle, Activity, Search, Zap, Clock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/shared/Card';
import { Badge } from '../components/shared/Badge';
import { Spinner } from '../components/shared/Spinner';
import { api } from '../lib/api';

export default function Maintenance() {
  const [summary, setSummary] = useState(null);
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rcaLoading, setRcaLoading] = useState(false);
  const [rcaResult, setRcaResult] = useState(null);
  const [selectedWo, setSelectedWo] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sumData, woData] = await Promise.all([
          api.getMaintenanceSummary(),
          api.getWorkOrders()
        ]);
        setSummary(sumData);
        setWorkOrders(woData);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRunRCA = async (wo) => {
    setSelectedWo(wo);
    setRcaLoading(true);
    setRcaResult(null);
    try {
      const result = await api.runRCA(wo.id);
      setRcaResult(result);
    } catch (err) {
      console.error(err);
      alert('Failed to generate RCA');
    } finally {
      setRcaLoading(false);
    }
  };

  if (loading) return <div className="h-full flex items-center justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-primary">Maintenance Intelligence</h1>
        <p className="text-sm text-textMuted mt-1">Predictive insights and 5-Why Root Cause Analysis driven by historical data.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-surface/50 border-l-4 border-l-primary">
          <CardContent className="p-4 flex items-center">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mr-4">
              <Activity className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-textMuted">Open Work Orders</p>
              <h3 className="text-2xl font-bold text-textMain">{summary?.open || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-surface/50 border-l-4 border-l-danger">
          <CardContent className="p-4 flex items-center">
            <div className="h-10 w-10 rounded-full bg-danger/10 flex items-center justify-center mr-4">
              <AlertTriangle className="h-5 w-5 text-danger" />
            </div>
            <div>
              <p className="text-sm text-textMuted">Critical Open</p>
              <h3 className="text-2xl font-bold text-textMain">{summary?.critical_open || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-surface/50 border-l-4 border-l-warning">
          <CardContent className="p-4 flex items-center">
            <div className="h-10 w-10 rounded-full bg-warning/10 flex items-center justify-center mr-4">
              <Clock className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-sm text-textMuted">In Progress</p>
              <h3 className="text-2xl font-bold text-textMain">{summary?.in_progress || 0}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-surface/50 border-l-4 border-l-success">
          <CardContent className="p-4 flex items-center">
            <div className="h-10 w-10 rounded-full bg-success/10 flex items-center justify-center mr-4">
              <CheckCircle className="h-5 w-5 text-success" />
            </div>
            <div>
              <p className="text-sm text-textMuted">Closed (30d)</p>
              <h3 className="text-2xl font-bold text-textMain">{summary?.closed || 0}</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col h-[600px] bg-surface/50">
          <CardHeader className="border-b border-border py-4">
            <CardTitle className="text-textMain flex items-center"><Wrench className="mr-2 h-5 w-5 text-primary" /> Active Work Orders</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-0">
            <div className="divide-y divide-border">
              {workOrders.filter(w => w.status !== 'closed').map(wo => (
                <div 
                  key={wo.id} 
                  className={`p-4 hover:bg-surfaceLight/50 cursor-pointer transition-colors ${selectedWo?.id === wo.id ? 'bg-primary/5 border-l-2 border-primary' : ''}`}
                  onClick={() => handleRunRCA(wo)}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-textMain">{wo.wo_number}</span>
                      <Badge variant={wo.priority === 'critical' ? 'critical' : wo.priority === 'high' ? 'danger' : 'warning'}>
                        {wo.priority.toUpperCase()}
                      </Badge>
                    </div>
                    <span className="text-xs text-textMuted">{new Date(wo.opened_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm font-medium text-textMain">{wo.equipment_name}</p>
                  <p className="text-sm text-textMuted mt-1 line-clamp-2">{wo.description}</p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-primary bg-primary/10 px-2 py-1 rounded">Assignee: {wo.assigned_to}</span>
                    <button className="text-xs font-medium text-textMain bg-surface border border-border hover:bg-primary/20 hover:border-primary/50 px-3 py-1 rounded transition-colors flex items-center">
                      <Zap className="h-3 w-3 mr-1 text-primary" /> Generate RCA
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="flex flex-col h-[600px] bg-surface/50">
          <CardHeader className="border-b border-border py-4 bg-surfaceLight/30">
            <CardTitle className="text-textMain flex items-center">
              <Activity className="mr-2 h-5 w-5 text-primary" /> AI Root Cause Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-6">
            {!selectedWo ? (
              <div className="h-full flex flex-col items-center justify-center text-textMuted">
                <Search className="h-12 w-12 mb-4 opacity-20" />
                <p>Select a work order to generate an AI RCA report</p>
              </div>
            ) : rcaLoading ? (
              <div className="h-full flex flex-col items-center justify-center">
                <Spinner size="lg" className="mb-4" />
                <p className="text-sm text-primary animate-pulse">Analyzing equipment history, manuals, and sensor data...</p>
              </div>
            ) : rcaResult?.error ? (
              <div className="text-danger p-4 bg-danger/10 rounded-lg border border-danger/20">
                Error generating RCA: {rcaResult.error}
              </div>
            ) : rcaResult ? (
              <div className="space-y-6 animate-in fade-in duration-500">
                <div className="border-b border-border pb-4">
                  <h3 className="text-sm font-semibold text-textMuted uppercase tracking-wider mb-2">Primary Root Cause</h3>
                  <p className="text-lg text-textMain font-medium bg-danger/10 border border-danger/20 p-3 rounded-lg text-danger">{rcaResult.root_cause}</p>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-textMuted uppercase tracking-wider mb-3">5-Why Analysis</h3>
                  <div className="space-y-2 relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-primary/50 before:to-transparent">
                    {rcaResult.why_chain.map((why, idx) => (
                      <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                        <div className="flex items-center justify-center w-6 h-6 rounded-full border border-primary bg-surface shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10 text-xs font-bold text-primary">
                          {idx + 1}
                        </div>
                        <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] bg-surfaceLight border border-border p-3 rounded-lg shadow-sm text-sm text-textMain">
                          {why}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-textMuted uppercase tracking-wider mb-3">Recommended Actions</h3>
                  <div className="space-y-2">
                    {rcaResult.corrective_actions.map((act, i) => (
                      <div key={i} className="flex justify-between items-center bg-surfaceLight p-3 rounded-lg border border-border">
                        <span className="text-sm text-textMain">{act.action}</span>
                        <Badge variant={act.priority.includes('immediate') ? 'danger' : 'warning'}>{act.priority}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="bg-primary/10 border border-primary/20 p-4 rounded-lg">
                  <h3 className="text-sm font-semibold text-primary mb-2 flex items-center"><Zap className="h-4 w-4 mr-1" /> AI Insights</h3>
                  <p className="text-sm text-textMain mb-2"><span className="text-textMuted">Recurrence Risk:</span> <Badge variant={rcaResult.recurrence_risk === 'high' ? 'danger' : 'warning'} className="ml-2 uppercase">{rcaResult.recurrence_risk}</Badge></p>
                  <p className="text-sm text-textMain mb-2"><span className="text-textMuted">At Risk:</span> {rcaResult.similar_equipment_at_risk.join(', ')}</p>
                  <p className="text-sm text-textMain"><span className="text-textMuted">PM Update:</span> {rcaResult.pm_recommendation}</p>
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
