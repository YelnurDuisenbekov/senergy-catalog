import { render, screen } from '@testing-library/react';
import App from './App';

test('renders navigation links', () => {
  render(<App />);
  expect(screen.getByText(/Системы/i)).toBeInTheDocument();
  expect(screen.getByText(/Оборудование/i)).toBeInTheDocument();
});
