-- Create enum types
CREATE TYPE public.app_role AS ENUM ('ADMIN', 'SUB_ADMIN', 'VENDOR', 'DELIVERY_PARTNER', 'USER');
CREATE TYPE public.bag_material AS ENUM ('PLASTIC', 'PAPER', 'CLOTH', 'BIODEGRADABLE');
CREATE TYPE public.installment_status AS ENUM ('PENDING', 'PAID', 'OVERDUE');
CREATE TYPE public.packing_order_status AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED');
CREATE TYPE public.payment_status AS ENUM ('PENDING', 'PARTIAL', 'PAID');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'USER',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create packing_bag_products table
CREATE TABLE public.packing_bag_products (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_name TEXT NOT NULL UNIQUE,
  description TEXT,
  dimensions TEXT,
  material_type bag_material NOT NULL,
  image_url TEXT,
  vendor_price DECIMAL(10, 2) NOT NULL,
  minimum_order_quantity INTEGER NOT NULL DEFAULT 1,
  stock_available INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.packing_bag_products ENABLE ROW LEVEL SECURITY;

-- Create packing_bag_orders table
CREATE TABLE public.packing_bag_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE,
  vendor_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  vendor_name TEXT NOT NULL,
  total_cost DECIMAL(10, 2) NOT NULL,
  items_count INTEGER NOT NULL DEFAULT 0,
  order_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  payment_status payment_status NOT NULL DEFAULT 'PENDING',
  status packing_order_status NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.packing_bag_orders ENABLE ROW LEVEL SECURITY;

-- Create packing_bag_order_items table
CREATE TABLE public.packing_bag_order_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.packing_bag_orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.packing_bag_products(id) ON DELETE RESTRICT,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.packing_bag_order_items ENABLE ROW LEVEL SECURITY;

-- Create installment_payments table
CREATE TABLE public.installment_payments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.packing_bag_orders(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  installment_number INTEGER NOT NULL CHECK (installment_number BETWEEN 1 AND 3),
  amount DECIMAL(10, 2) NOT NULL,
  due_date TIMESTAMP WITH TIME ZONE NOT NULL,
  paid_date TIMESTAMP WITH TIME ZONE,
  status installment_status NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(order_id, installment_number)
);

ALTER TABLE public.installment_payments ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.has_role(auth.uid(), 'ADMIN') OR public.has_role(auth.uid(), 'SUB_ADMIN'));

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'ADMIN'));

-- RLS Policies for packing_bag_products
CREATE POLICY "Anyone can view active products"
  ON public.packing_bag_products FOR SELECT
  USING (is_active = true OR public.has_role(auth.uid(), 'ADMIN') OR public.has_role(auth.uid(), 'SUB_ADMIN'));

CREATE POLICY "Admins can manage products"
  ON public.packing_bag_products FOR ALL
  USING (public.has_role(auth.uid(), 'ADMIN') OR public.has_role(auth.uid(), 'SUB_ADMIN'));

-- RLS Policies for packing_bag_orders
CREATE POLICY "Vendors can view their own orders"
  ON public.packing_bag_orders FOR SELECT
  USING (auth.uid() = vendor_id OR public.has_role(auth.uid(), 'ADMIN') OR public.has_role(auth.uid(), 'SUB_ADMIN'));

CREATE POLICY "Admins can manage all orders"
  ON public.packing_bag_orders FOR ALL
  USING (public.has_role(auth.uid(), 'ADMIN') OR public.has_role(auth.uid(), 'SUB_ADMIN'));

-- RLS Policies for packing_bag_order_items
CREATE POLICY "Users can view order items they have access to"
  ON public.packing_bag_order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.packing_bag_orders
      WHERE packing_bag_orders.id = packing_bag_order_items.order_id
      AND (packing_bag_orders.vendor_id = auth.uid() OR public.has_role(auth.uid(), 'ADMIN') OR public.has_role(auth.uid(), 'SUB_ADMIN'))
    )
  );

CREATE POLICY "Admins can manage order items"
  ON public.packing_bag_order_items FOR ALL
  USING (public.has_role(auth.uid(), 'ADMIN') OR public.has_role(auth.uid(), 'SUB_ADMIN'));

-- RLS Policies for installment_payments
CREATE POLICY "Vendors can view their own installments"
  ON public.installment_payments FOR SELECT
  USING (auth.uid() = vendor_id OR public.has_role(auth.uid(), 'ADMIN') OR public.has_role(auth.uid(), 'SUB_ADMIN'));

CREATE POLICY "Admins can manage installments"
  ON public.installment_payments FOR ALL
  USING (public.has_role(auth.uid(), 'ADMIN') OR public.has_role(auth.uid(), 'SUB_ADMIN'));

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'USER');
  
  RETURN NEW;
END;
$$;

-- Trigger for new user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_packing_bag_products_updated_at
  BEFORE UPDATE ON public.packing_bag_products
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_packing_bag_orders_updated_at
  BEFORE UPDATE ON public.packing_bag_orders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_installment_payments_updated_at
  BEFORE UPDATE ON public.installment_payments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();