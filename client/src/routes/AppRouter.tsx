import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '../layouts/DashboardLayout'
import { ModulePlaceholderPage } from '../pages/ModulePlaceholderPage'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <div className="mx-auto max-w-2xl px-4 py-12">
              <ModulePlaceholderPage
                title="Sign In"
                milestone="Milestone 4"
                summary="User login screen with email/password validation and error feedback."
                plannedItems={[
                  'Email and password form validation',
                  'Auth error & success alerts',
                  'Protected route redirect flow',
                  'Link to user registration',
                ]}
              />
            </div>
          }
        />
        <Route
          path="/register"
          element={
            <div className="mx-auto max-w-2xl px-4 py-12">
              <ModulePlaceholderPage
                title="Create Account"
                milestone="Milestone 4"
                summary="New user registration with client-side checks aligned to backend rules."
                plannedItems={[
                  'Name, email, and strong password validation',
                  'Inline field error feedback',
                  'Privacy & screening notice',
                  'Redirect to Health Profile onboarding',
                ]}
              />
            </div>
          }
        />

        <Route element={<DashboardLayout />}>
          <Route
            path="/dashboard"
            element={
              <ModulePlaceholderPage
                title="Health & Nutrition Dashboard"
                milestone="Milestone 5"
                summary="Central overview combining BMI summary, recent food scans, lab reports, and food picks."
                plannedItems={[
                  'Welcome & profile summary card',
                  'BMI status summary card',
                  'Recent NutriScan results',
                  'Recent lab reports & quick navigation',
                ]}
              />
            }
          />
          <Route
            path="/profile"
            element={
              <ModulePlaceholderPage
                title="Health Profile & BMI Calculator"
                milestone="Milestone 6"
                summary="Manage age, height, weight, activity level, dietary preferences, allergies, and BMI."
                plannedItems={[
                  'Editable health profile form',
                  'Allergy & dietary tag management',
                  'BMI calculation and general category',
                  'Medical screening disclaimer',
                ]}
              />
            }
          />
          <Route
            path="/nutriscan"
            element={
              <ModulePlaceholderPage
                title="NutriScan AI"
                milestone="Milestone 7"
                summary="Upload packaged food labels, review OCR extraction, confirm values, and compare products."
                plannedItems={[
                  'Food-label image upload & preview',
                  'Editable OCR fields (null for missing values)',
                  'Transparent nutrition score breakdown',
                  'Side-by-side product comparison',
                ]}
              />
            }
          />
          <Route
            path="/reports"
            element={
              <ModulePlaceholderPage
                title="Laboratory Report Analyzer"
                milestone="Milestone 8"
                summary="Upload PDF or image lab reports, review extracted markers, and confirm values."
                plannedItems={[
                  'PDF and image report upload',
                  'Marker values, units & reference ranges',
                  'User confirmation screen',
                  'Saved laboratory report history',
                ]}
              />
            }
          />
          <Route
            path="/recommendations"
            element={
              <ModulePlaceholderPage
                title="Personalized Food Recommendations"
                milestone="Milestone 9"
                summary="Explore allergy-filtered food recommendations with explainable suitability reasons."
                plannedItems={[
                  'Recommended food cards',
                  'Allergy & dietary preference filters',
                  'Nutritional summary per food',
                  'Clear explanation for each match',
                ]}
              />
            }
          />
          <Route
            path="/chat"
            element={
              <ModulePlaceholderPage
                title="AI Nutrition Chatbot"
                milestone="Milestone 9"
                summary="Ask general nutrition and label questions grounded in trusted reference sources."
                plannedItems={[
                  'Interactive chat message thread',
                  'Session history & loading states',
                  'Trusted source attribution pills',
                  'Graceful error handling',
                ]}
              />
            }
          />
          <Route
            path="/tracking"
            element={
              <ModulePlaceholderPage
                title="Health Tracking & Trends"
                milestone="Milestone 10"
                summary="Visualize BMI and weight trends over time alongside scan and lab history."
                plannedItems={[
                  'BMI & weight trend charts (Recharts)',
                  'Previous food scan history',
                  'Laboratory report timeline',
                  'Date-range filter controls',
                ]}
              />
            }
          />
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
