import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useAuth } from "./contexts/AuthContext";
import { AuthPage } from "./components/AuthPage";
import { Sidebar } from "./components/Sidebar";
import { DashboardPage } from "./components/DashboardPage";
import { MonthPage } from "./components/MonthPage";
import { AeroBackground } from "./components/AeroBackground";
import { loadAllMonths, saveMonth, replaceAllMonths } from "./utils/storage";
import { monthKey, emptyMonth } from "./utils/finance";
import type { MonthsMap, View } from "./types";

function AeroSpinner() {
  return <div className="w-5 h-5 rounded-full border-2 border-accent-light border-t-accent animate-spin" />;
}

export default function App() {
  const { user, loading: authLoading } = useAuth();
  const [months, setMonths] = useState<MonthsMap>({});
  const [dataLoading, setDataLoading] = useState(false);
  const [view, setView] = useState<View>({ page: "dashboard" });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewYear, setViewYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (!user) {
      setMonths({});
      return;
    }
    setDataLoading(true);
    loadAllMonths(user.uid)
      .then(setMonths)
      .finally(() => setDataLoading(false));
  }, [user]);

  const handleAddMonth = (year: number, month: number) => {
    if (!user) return;
    const key = monthKey(year, month);
    if (months[key]) return;
    const data = emptyMonth();
    setMonths((prev) => ({ ...prev, [key]: data }));
    saveMonth(user.uid, key, data);
  };

  const handleReplaceAll = async (data: MonthsMap) => {
    if (!user) return;
    await replaceAllMonths(user.uid, data);
  };

  if (authLoading) {
    return (
      <>
        <AeroBackground />
        <div className="min-h-screen flex items-center justify-center">
          <AeroSpinner />
        </div>
      </>
    );
  }

  if (!user)
    return (
      <>
        <AeroBackground />
        <AuthPage />
      </>
    );

  return (
    <>
      <AeroBackground />
      <div className="flex h-screen w-full max-w-[2400px] mx-auto font-sans p-3 gap-3 overflow-hidden">
        {sidebarOpen && <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 md:hidden" onClick={() => setSidebarOpen(false)} />}

        <Sidebar
          months={months}
          setMonths={setMonths}
          view={view}
          setView={setView}
          viewYear={viewYear}
          setViewYear={setViewYear}
          onAddMonth={handleAddMonth}
          onReplaceAll={handleReplaceAll}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 overflow-hidden flex flex-col relative z-0 rounded-2xl">
          {dataLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <AeroSpinner />
            </div>
          ) : (
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={`${view.page}-${view.year}-${view.month}`}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
                }}
                exit={{
                  opacity: 0,
                  y: -8,
                  scale: 0.98,
                  transition: { duration: 0.2, ease: "easeIn" },
                }}
                className="flex-1 min-h-0 flex flex-col"
              >
                {view.page === "dashboard" && (
                  <DashboardPage months={months} setView={setView} viewYear={viewYear} onOpenSidebar={() => setSidebarOpen(true)} />
                )}
                {view.page === "month" && view.year !== undefined && view.month !== undefined && (
                  <MonthPage
                    uid={user.uid}
                    year={view.year}
                    month={view.month}
                    months={months}
                    setMonths={setMonths}
                    setView={setView}
                    onOpenSidebar={() => setSidebarOpen(true)}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>
    </>
  );
}
