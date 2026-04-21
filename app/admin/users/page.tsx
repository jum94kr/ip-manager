import { UserCreateForm } from "@/components/forms/user-create-form";
import { UserUpdateForm } from "@/components/forms/user-update-form";
import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateTime, toKoreanRole } from "@/lib/utils";

export default async function AdminUsersPage() {
  await requireAdmin();
  const users = await prisma.user.findMany({
    include: {
      _count: {
        select: {
          ranges: true,
          ipAddresses: true,
          histories: true
        }
      }
    },
    orderBy: {
      createdAt: "asc"
    }
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="사용자 관리"
        description="사용자를 생성하고 권한 및 비밀번호를 관리합니다."
      />

      <UserCreateForm />

      <Card>
        <CardHeader>
          <CardTitle>사용자 목록</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>로그인 ID</TableHead>
                <TableHead>권한</TableHead>
                <TableHead>CIDR 수</TableHead>
                <TableHead>IP 수</TableHead>
                <TableHead>이력 수</TableHead>
                <TableHead>생성일</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.loginId}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                      {toKoreanRole(user.role)}
                    </Badge>
                  </TableCell>
                  <TableCell>{user._count.ranges}</TableCell>
                  <TableCell>{user._count.ipAddresses}</TableCell>
                  <TableCell>{user._count.histories}</TableCell>
                  <TableCell>{formatDateTime(user.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="grid gap-4">
            {users.map((user) => (
              <Card key={`${user.id}-edit`} className="border-dashed shadow-none">
                <CardHeader>
                  <CardTitle className="text-lg">
                    {user.loginId} 계정 관리
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <UserUpdateForm userId={user.id} defaultRole={user.role} />
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
