# Student Spending Tracker

A React application designed to help college students manage a limited monthly budget. Small purchases like food, coffee, gas, and entertainment can add up without students noticing. This app helps students record expenses, track their spending, and see how much money remains in their monthly budget.

## How to run

1. Open the project folder in VS Code.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the localhost link shown in the terminal.

## Features

- Set a monthly budget.
- Add expenses manually or search for food products and their reference prices.
- Sort expenses by date or amount and filter them by category.
- Delete individual expenses or clear all expenses.
- View monthly spending by category using a pie chart.
- View yearly spending from January to December using a bar chart.
- Save expenses and the budget in the browser using `localStorage`.

## Data source

The application uses a local JSON dataset stored in `public/products.json`. It contains 54 recorded product-price entries collected from publicly available sources. The dataset is loaded using JavaScript's `fetch()` function.

Each record contains a product name, package size, price in USD, observation date, retailer, and source URL.

Sources:

- Open Prices / Open Food Facts contributors (ODbL): https://huggingface.co/datasets/openfoodfacts/open-prices
- Target: https://www.target.com/
- Walmart: https://www.walmart.com/


These prices are historical reference prices, not live store prices. Users can change the suggested amount to match what they actually paid or enter expenses manually if a product is unavailable.

## Application structure

The application was built using React, JavaScript, and CSS. It has nine separate components in `src/components`, with shared state managed in `App.jsx`.

The three main views are Add an Expense, This Month, and Yearly Overview.

## Usability testing

I created a Google Form called "Measuring Usability of Student Spending Tracker" using the System Usability Scale (SUS). Three people tested the application and completed the ten SUS questions, along with additional questions about problems and possible improvements.

### Results

- Average SUS score: 85.8 out of 100.
- All three testers reported that the features worked as expected.
- All three rated the website positively for ease of use.
- No testers reported technical problems.

### User feedback

One tester was initially unsure what the product search bar was for. Another wanted more product choices and clearer manual entry options. Other suggestions included displaying the budget total below Recent Expenses and making it clearer that users can enter their own budget.

### Changes after testing

Based on user feedback, I updated the product search
instructions to better explain how the search bar works
and clarify that users can enter expenses manually
without searching for a product.




