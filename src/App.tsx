import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { BackgroundImportProvider } from "@/contexts/BackgroundImportContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ChangePassword from "./pages/ChangePassword";
import DecisionAppCreate from "./pages/DecisionAppCreate";
import PPDList from "./pages/PPDList";
import PPDView from "./pages/PPDView";
import CaseView from "./pages/CaseView";
import Cases from "./pages/Cases";
import CaseCreate from "./pages/CaseCreate";
import CaseStakeholders from "./pages/CaseStakeholders";
import CaseDetails from "./pages/CaseDetails";
import DataSources from "./pages/DataSources";
import Policies from "./pages/Policies";
import Analytics from "./pages/Analytics";
import NotFound from "./pages/NotFound";
import AdminDashboard from "./pages/admin/AdminDashboard";
import DataSourceMaster from "./pages/admin/DataSourceMaster";
import IndicatorMaster from "./pages/admin/IndicatorMaster";
import PolicyMaster from "./pages/admin/PolicyMaster";
import PolicyIndicators from "./pages/admin/PolicyIndicators";
import ProductMaster from "./pages/admin/ProductMaster";
import ProgramMaster from "./pages/admin/ProgramMaster";
import ReviewQueue from "./pages/admin/ReviewQueue";
import PublishQueue from "./pages/admin/PublishQueue";
import ReviewDetail from "./pages/admin/ReviewDetail";
import DocMappingMaster from "./pages/admin/DocMappingMaster";
import ApiMaster from "./pages/admin/ApiMaster";
import ApiMappingMaster from "./pages/admin/ApiMappingMaster";
import ApiParamsMaster from "./pages/admin/ApiParamsMaster";
import UserManagement from "./pages/admin/UserManagement";
import OrgSetup from "./pages/admin/OrgSetup";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <BackgroundImportProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/auth" element={<Auth />} />
              
              {/* Protected Routes */}
              <Route path="/" element={<ProtectedRoute moduleName="dashboard"><Index /></ProtectedRoute>} />
              <Route path="/apps" element={<ProtectedRoute moduleName="ppd-create"><PPDList /></ProtectedRoute>} />
              <Route path="/apps/create" element={<ProtectedRoute moduleName="ppd-create"><DecisionAppCreate /></ProtectedRoute>} />
              <Route path="/apps/:id" element={<ProtectedRoute moduleName="ppd-create"><PPDView /></ProtectedRoute>} />
              <Route path="/apps/:id/edit" element={<ProtectedRoute moduleName="ppd-create"><DecisionAppCreate /></ProtectedRoute>} />
              <Route path="/create" element={<ProtectedRoute moduleName="ppd-create"><DecisionAppCreate /></ProtectedRoute>} />
              <Route path="/case" element={<ProtectedRoute moduleName="cases"><CaseView /></ProtectedRoute>} />
              <Route path="/cases" element={<ProtectedRoute moduleName="cases"><Cases /></ProtectedRoute>} />
              <Route path="/cases/create" element={<ProtectedRoute moduleName="cases"><CaseCreate /></ProtectedRoute>} />
              <Route path="/cases/:id/stakeholders" element={<ProtectedRoute moduleName="cases"><CaseStakeholders /></ProtectedRoute>} />
              <Route path="/cases/:id/details" element={<ProtectedRoute moduleName="cases"><CaseDetails /></ProtectedRoute>} />
              <Route path="/data-sources" element={<ProtectedRoute moduleName="data-sources"><DataSources /></ProtectedRoute>} />
              <Route path="/policies" element={<ProtectedRoute moduleName="policies"><Policies /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute moduleName="analytics"><Analytics /></ProtectedRoute>} />
              <Route path="/change-password" element={<ProtectedRoute><ChangePassword /></ProtectedRoute>} />
              
              {/* Admin Routes */}
              <Route path="/admin" element={<ProtectedRoute moduleName="admin-master-data"><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute moduleName="admin-user-management"><UserManagement /></ProtectedRoute>} />
              <Route path="/admin/data-sources" element={<ProtectedRoute moduleName="admin-master-data"><DataSourceMaster /></ProtectedRoute>} />
              <Route path="/admin/indicators" element={<ProtectedRoute moduleName="admin-master-data"><IndicatorMaster /></ProtectedRoute>} />
              <Route path="/admin/policies" element={<ProtectedRoute moduleName="admin-master-data"><PolicyMaster /></ProtectedRoute>} />
              <Route path="/admin/policy-indicators" element={<ProtectedRoute moduleName="admin-master-data"><PolicyIndicators /></ProtectedRoute>} />
              <Route path="/admin/products" element={<ProtectedRoute moduleName="admin-master-data"><ProductMaster /></ProtectedRoute>} />
              <Route path="/admin/programs" element={<ProtectedRoute moduleName="admin-master-data"><ProgramMaster /></ProtectedRoute>} />
              <Route path="/admin/doc-mappings" element={<ProtectedRoute moduleName="admin-master-data"><DocMappingMaster /></ProtectedRoute>} />
              <Route path="/admin/api-master" element={<ProtectedRoute moduleName="admin-master-data"><ApiMaster /></ProtectedRoute>} />
              <Route path="/admin/api-mappings" element={<ProtectedRoute moduleName="admin-master-data"><ApiMappingMaster /></ProtectedRoute>} />
              <Route path="/admin/api-params" element={<ProtectedRoute moduleName="admin-master-data"><ApiParamsMaster /></ProtectedRoute>} />
              <Route path="/admin/review-queue" element={<ProtectedRoute moduleName="ppd-review"><ReviewQueue /></ProtectedRoute>} />
              <Route path="/admin/publish-queue" element={<ProtectedRoute moduleName="ppd-review"><PublishQueue /></ProtectedRoute>} />
              <Route path="/admin/review/:id" element={<ProtectedRoute moduleName="ppd-review"><ReviewDetail /></ProtectedRoute>} />
              <Route path="/admin/org-setup" element={<ProtectedRoute><OrgSetup /></ProtectedRoute>} />
              
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BackgroundImportProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
