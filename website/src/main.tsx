import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@maelstrom-futurism/core';
import { ToastProvider } from '@maelstrom-futurism/feedback';
import '@maelstrom-futurism/core/fonts.css';

import Layout from './components/Layout.tsx';
import App from './pages/App.tsx';
import Theming from './pages/Theming.tsx';
// import ColorTool from './pages/ColorTool.tsx';
import Inputs from './pages/Inputs.tsx';
import DropZonePage from './pages/DropZone.tsx';
import DateTimePage from './pages/DateTime.tsx';
import AccordionPage from './pages/Accordion.tsx';
import PageGrid from './pages/Grid.tsx';
import PageContainers from './pages/Containers.tsx';
import PagePaper from './pages/Paper.tsx';
import ContentBoxPage from './pages/ContentBox.tsx';
import ImagesPage from './pages/Images.tsx';
import CardPage from './pages/Card.tsx';
import CountUpPage from './pages/CountUp.tsx';
import Buttons from './pages/Buttons.tsx';
import Icons from './pages/Icons.tsx';
import PageTooltip from './pages/Tooltip.tsx';
import PageModal from './pages/Modal.tsx';
import PagePaperReadability from './pages/PaperReadability.tsx';
import PageTable from './pages/Table.tsx';
import FormBuilderPage from './pages/FormBuilder.tsx';
import FormPage from './pages/Form.tsx';
import OtpInputPage from './pages/OtpInput.tsx';
import RadioPage from './pages/Radio.tsx';
import CheckboxPage from './pages/Checkbox.tsx';
import PageNavbar from './pages/Navbar.tsx';
import SelectPage from './pages/Select.tsx';
import TabsPage from './pages/Tabs.tsx';
import FeedbackPage from './pages/Feedback.tsx';
import SecretPage from './pages/SecretPage.tsx';

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      ...['/', '/getting_started'].map(path => ({
        path,
        element: <App />,
      })),
      {
        path: '/buttons',
        element: <Buttons />,
      },
      {
        path: '/box_and_contentbox',
        element: <ContentBoxPage />,
      },
      {
        path: '/images',
        element: <ImagesPage />,
      },
      {
        path: '/card',
        element: <CardPage />,
      },
      {
        path: '/countup',
        element: <CountUpPage />,
      },
      {
        path: '/table',
        element: <PageTable />,
      },
      {
        path: '/theming',
        element: <Theming />,
      },
      //      {
      //        path: '/color_tool',
      //        element: <ColorTool />
      //      },
      {
        path: '/inputs',
        element: <Inputs />,
      },
      {
        path: '/dropzone',
        element: <DropZonePage />,
      },
      {
        path: '/datetime',
        element: <DateTimePage />,
      },
      {
        path: '/accordion',
        element: <AccordionPage />,
      },
      {
        path: '/form',
        element: <FormBuilderPage />,
      },
      {
        path: '/form_component',
        element: <FormPage />,
      },
      {
        path: '/otp_input',
        element: <OtpInputPage />,
      },
      {
        path: '/tooltip',
        element: <PageTooltip />,
      },
      {
        path: '/layout/containers',
        element: <PageContainers />,
      },
      {
        path: '/layout/grid',
        element: <PageGrid />,
      },
      {
        path: '/modal',
        element: <PageModal />,
      },
      {
        path: '/paper',
        element: <PagePaper />,
      },
      {
        path: '/paper_readability',
        element: <PagePaperReadability />,
      },
      {
        path: '/radio',
        element: <RadioPage />,
      },
      {
        path: '/checkbox',
        element: <CheckboxPage />,
      },
      {
        path: '/select',
        element: <SelectPage />,
      },
      {
        path: '/tabs',
        element: <TabsPage />,
      },
      {
        path: '/alert_toast',
        element: <FeedbackPage />,
      },
      {
        path: '/icons',
        element: <Icons />,
      },
      {
        path: '/navbar',
        element: <PageNavbar />,
      },
      {
        path: '/asdf/jkl123',
        element: <SecretPage />,
      },
    ],
  },
]);

const root = document.getElementById('root');
if (!root) throw new Error('The page has no #root element.');

createRoot(root).render(
  <StrictMode>
    <ThemeProvider theme={createTheme('nordLight')} darkTheme={createTheme('nordDark')}>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
);
