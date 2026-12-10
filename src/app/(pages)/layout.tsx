 
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
     <>
         <main className="flex-1 lg:pb-0">
          {children}
        </main>
     </>
  );
}
